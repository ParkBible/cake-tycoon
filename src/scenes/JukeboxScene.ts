import Phaser from 'phaser';
import { scheduleSfx, type Sfx } from '../audio/sfx';
import {
  createMasterOutput,
  createSongPlayback,
  SongScore,
  type SongPlayback,
  type SongPlayer,
} from '../audio/songPlayer';
import { ChipSynth } from '../audio/synth';
import { SCREEN_SIZES } from '../config';
import { PLAYLIST, type PlaylistEntry } from '../data/music/playlist';
import { SFX } from '../data/sfx';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { addButtonRow, type ButtonRow, type TextButton } from '../ui/TextButton';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';

// 음악 듣기: 주소에 ?scene=jukebox 를 붙이면 열린다.
// 곡을 틀고, 템포를 바꾸고, 채널을 하나씩 꺼 보면서 어디가 거슬리는지 찾는다. 효과음도 하나씩 들어 본다.
// 소리 크기 설정과 상관없이 악보에 적은 크기 그대로 들려준다.
const TITLE_Y = 12;
const SONG_Y = 48;
const PLAY = { top: 68, width: 120, height: 28, gap: 16 } as const;
const TEMPO = { top: 108, width: 140, height: 24, gap: 16 } as const;
const CHANNEL_LABEL_Y = 146;
const CHANNEL = { top: 164, width: 76, height: 24, gap: 8 } as const;
const SFX_LABEL_Y = 202;
const SFX_ROW = { top: 220, width: 80, height: 24, gap: 8 } as const;
const SFX_PER_ROW = 7;
const SFX_ROW_STEP = 34;
const HINTS_TOP = 296;
const HINT_LINE_HEIGHT = 16;
/** 정지할 때 딸깍거리지 않을 만큼만 부드럽게 줄인다 */
const STOP_SMOOTH_SEC = 0.01;

const HINTS = [
  '느낌을 편하게 알려 주세요.',
  '예: 너무 빨라 / 멜로디가 슬퍼 / 드럼이 시끄러워',
  '소리가 안 나면 기기 무음 모드를 확인해 주세요.',
] as const;

interface JukeboxAudio {
  readonly context: AudioContext;
  readonly output: AudioNode;
  readonly sfxSynth: ChipSynth;
}

/** 고른 곡과 그 곡에 맞춰 만든 버튼들. 곡을 바꾸면 통째로 새로 만든다 */
interface Selection {
  readonly entry: PlaylistEntry;
  readonly score: SongScore;
  readonly toggleRows: readonly ToggleRow[];
  /** 이 곡의 버튼을 아직 하나도 누르지 않았으면 null */
  playback: SongPlayback | null;
}

interface Button {
  readonly label: string;
  readonly onPress: () => void;
}

/** 켜져 있으면 진하게, 꺼져 있으면 흐리게 보이는 버튼 */
interface Toggle extends Button {
  readonly isOn: () => boolean;
}

interface ToggleRow {
  readonly toggles: readonly Toggle[];
  readonly views: readonly TextButton[];
}

export class JukeboxScene extends Phaser.Scene {
  private audio: JukeboxAudio | null = null;
  private selection: Selection | null = null;

  constructor() {
    super('Jukebox');
  }

  create(): void {
    this.audio = null;
    this.selection = null;
    this.cameras.main.setBackgroundColor(UI_COLORS.background);

    const centerX = SCREEN_SIZES.wide.width / 2;
    this.addText(centerX, TITLE_Y, '음악 듣기', TEXT_COLORS.accent, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);
    this.addText(centerX, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    this.addText(centerX, SFX_LABEL_Y, '효과음', TEXT_COLORS.normal);
    HINTS.forEach((hint, index) =>
      this.addText(centerX, HINTS_TOP + index * HINT_LINE_HEIGHT, hint, TEXT_COLORS.normal),
    );

    this.addRow(PLAY, [
      { label: '이전 곡', onPress: () => this.moveSong(-1) },
      { label: '재생 / 정지', onPress: () => this.togglePlaying() },
      { label: '다음 곡', onPress: () => this.moveSong(1) },
    ]);
    for (const { row, buttons } of sfxRows(() => this.ensureAudio())) this.addRow(row, buttons);
    this.moveSong(0);

    const redraw = () => {
      if (!this.selection) return;
      const { entry, toggleRows } = this.selection;
      for (const row of toggleRows) dimTurnedOff(row);
      const order = `${PLAYLIST.indexOf(entry) + 1}/${PLAYLIST.length}`;
      const bpm = this.player?.bpm ?? entry.song.bpm;
      const state = this.player?.playing ? '재생 중' : '멈춤';
      songText.setText(`${order} · ${entry.song.name} · ${bpm} BPM · ${state}`);
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, () => {
      // 휴대폰은 손가락을 뗄 때에야 소리를 켜게 해 준다
      if (this.audio?.context.state === 'suspended') void this.audio.context.resume();
      redraw();
    });
    redraw();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.closeAudio());
  }

  /** 고른 곡의 재생기. 이 곡의 버튼을 아직 하나도 누르지 않았으면 null */
  private get player(): SongPlayer | null {
    return this.selection?.playback?.player ?? null;
  }

  /** 재생 목록에서 offset만큼 옮긴다. 끝을 넘으면 돌아간다. 듣던 중이면 옮긴 곡을 바로 튼다 */
  private moveSong(offset: number): void {
    const previous = this.selection;
    const index = previous ? PLAYLIST.indexOf(previous.entry) + offset : 0;
    const entry = PLAYLIST.at(index % PLAYLIST.length);
    if (!entry) return;
    const wasPlaying = this.player?.playing ?? false;
    this.player?.stop();
    previous?.playback?.gain.disconnect();
    for (const { views } of previous?.toggleRows ?? []) for (const view of views) view.destroy();

    const score = new SongScore(entry.song);
    const toggleRows = [
      this.addToggleRow(TEMPO, this.tempoToggles(entry)),
      this.addToggleRow(CHANNEL, this.channelToggles(score)),
    ];
    this.selection = { entry, score, toggleRows, playback: null };
    if (wasPlaying) this.togglePlaying();
  }

  private togglePlaying(): void {
    const playback = this.ensurePlayback();
    if (!playback) return;
    const { player, gain } = playback;
    if (player.playing) player.stop();
    else player.start();
    // 길게 까는 화음은 이미 예약해 둔 만큼 몇 초 더 울린다. 멈추면 바로 조용해지게 소리 길을 닫는다
    const level = player.playing ? 1 : 0;
    gain.gain.setTargetAtTime(level, gain.context.currentTime, STOP_SMOOTH_SEC);
  }

  private tempoToggles({ song, tempos }: PlaylistEntry): Toggle[] {
    return tempos.map(({ label, bpm }) => ({
      label: `${label} ${bpm}`,
      isOn: () => (this.player?.bpm ?? song.bpm) === bpm,
      onPress: () => this.ensurePlayer()?.setBpm(bpm),
    }));
  }

  private channelToggles(score: SongScore): Toggle[] {
    return score.channelLabels.map(({ id, label }) => ({
      label,
      isOn: () => !this.player?.isMuted(id),
      onPress: () => this.ensurePlayer()?.toggleMute(id),
    }));
  }

  private addToggleRow(row: ButtonRow, toggles: readonly Toggle[]): ToggleRow {
    return { toggles, views: this.addRow(row, toggles) };
  }

  /** 누르는 소리가 들어 보려는 소리와 섞이지 않게, 모든 버튼을 소리 없이 만든다 */
  private addRow(row: ButtonRow, buttons: readonly Button[]): TextButton[] {
    const silent = buttons.map((button) => ({ ...button, isSilent: true }));
    return addButtonRow(this, row, silent);
  }

  private ensurePlayer(): SongPlayer | null {
    return this.ensurePlayback()?.player ?? null;
  }

  private ensurePlayback(): SongPlayback | null {
    if (!this.selection) return null;
    const { context, output } = this.ensureAudio();
    this.selection.playback ??= createSongPlayback(context, output, this.selection.score);
    return this.selection.playback;
  }

  /**
   * 브라우저는 사람이 화면을 누른 뒤에만 소리를 낼 수 있게 한다.
   * 그래서 오디오는 처음 버튼을 눌렀을 때 만든다.
   */
  private ensureAudio(): JukeboxAudio {
    if (this.audio) return this.audio;
    const context = new AudioContext();
    const output = createMasterOutput(context);
    this.audio = { context, output, sfxSynth: new ChipSynth(context, output) };
    return this.audio;
  }

  private closeAudio(): void {
    this.player?.stop();
    void this.audio?.context.close();
    this.audio = null;
  }

  private addText(x: number, y: number, text: string, color: string, scale = 1): PixelText {
    return addPixelText(this, { x, y, text, color, scale, align: 'center' });
  }
}

function sfxRows(ensureAudio: () => JukeboxAudio): { row: ButtonRow; buttons: Button[] }[] {
  const sounds: readonly Sfx[] = Object.values(SFX);
  const buttons = sounds.map((sfx) => {
    let presses = 0;
    return {
      label: sfx.label,
      onPress: () => {
        const { context, sfxSynth } = ensureAudio();
        // 콤보나 말소리처럼 높낮이가 바뀌는 소리는 누를 때마다 다음 높이로 들려준다
        const { semitones = [0] } = sfx;
        scheduleSfx(sfxSynth, sfx, context.currentTime, semitones[presses % semitones.length]);
        presses += 1;
      },
    };
  });
  return Array.from({ length: Math.ceil(buttons.length / SFX_PER_ROW) }, (_, index) => ({
    row: { ...SFX_ROW, top: SFX_ROW.top + index * SFX_ROW_STEP },
    buttons: buttons.slice(index * SFX_PER_ROW, (index + 1) * SFX_PER_ROW),
  }));
}

function dimTurnedOff({ toggles, views }: ToggleRow): void {
  views.forEach((view, index) => view.setDimmed(!toggles[index]?.isOn()));
}
