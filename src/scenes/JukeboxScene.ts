import Phaser from 'phaser';
import { scheduleSfx, type Sfx } from '../audio/sfx';
import { createMasterOutput, SongPlayer, SongScore } from '../audio/songPlayer';
import { ChipSynth } from '../audio/synth';
import { GAME_WIDTH } from '../config';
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

/** 틀어 본 곡. output은 이 곡만 지나는 길이라, 닫으면 길게 끄는 음까지 바로 조용해진다 */
interface Playback {
  readonly player: SongPlayer;
  readonly output: AudioNode;
}

/** 고른 곡과 그 곡에 맞춰 만든 버튼들. 곡을 바꾸면 통째로 새로 만든다 */
interface Selection {
  readonly entry: PlaylistEntry;
  readonly score: SongScore;
  readonly rows: readonly DrawnRow[];
  /** 한 번도 틀지 않았으면 null */
  playback: Playback | null;
}

interface Button {
  readonly label: string;
  /** 진하게(켜짐) 그릴지 */
  readonly active: () => boolean;
  readonly onPress: () => void;
}

interface DrawnRow {
  readonly buttons: readonly Button[];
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

    const centerX = GAME_WIDTH / 2;
    this.addText(centerX, TITLE_Y, '음악 듣기', TEXT_COLORS.accent, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);
    this.addText(centerX, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    this.addText(centerX, SFX_LABEL_Y, '효과음', TEXT_COLORS.normal);
    HINTS.forEach((hint, index) =>
      this.addText(centerX, HINTS_TOP + index * HINT_LINE_HEIGHT, hint, TEXT_COLORS.normal),
    );

    this.addRow(PLAY, [
      { label: '이전 곡', active: () => true, onPress: () => this.moveSong(-1) },
      { label: '재생 / 정지', active: () => true, onPress: () => this.togglePlaying() },
      { label: '다음 곡', active: () => true, onPress: () => this.moveSong(1) },
    ]);
    for (const { row, buttons } of sfxRows(() => this.ensureAudio())) this.addRow(row, buttons);
    this.moveSong(0);

    const redraw = () => {
      if (!this.selection) return;
      const { entry, rows, playback } = this.selection;
      for (const row of rows) dimInactive(row);
      const order = `${PLAYLIST.indexOf(entry) + 1}/${PLAYLIST.length}`;
      const bpm = playback?.player.bpm ?? entry.song.bpm;
      const state = playback?.player.playing ? '재생 중' : '멈춤';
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

  /** 재생 목록에서 offset만큼 옮긴다. 끝을 넘으면 돌아간다. 듣던 중이면 옮긴 곡을 바로 튼다 */
  private moveSong(offset: number): void {
    const previous = this.selection;
    const index = previous ? PLAYLIST.indexOf(previous.entry) + offset : 0;
    const entry = PLAYLIST.at(index % PLAYLIST.length);
    if (!entry) return;
    const wasPlaying = previous?.playback?.player.playing ?? false;
    previous?.playback?.player.stop();
    previous?.playback?.output.disconnect();
    for (const { views } of previous?.rows ?? []) for (const view of views) view.destroy();

    const score = new SongScore(entry.song);
    const rows = [
      this.addRow(TEMPO, this.tempoButtons(entry)),
      this.addRow(CHANNEL, this.channelButtons(score)),
    ];
    this.selection = { entry, score, rows, playback: null };
    if (wasPlaying) this.togglePlaying();
  }

  private togglePlaying(): void {
    const player = this.ensurePlayer();
    if (player?.playing) player.stop();
    else player?.start();
  }

  private tempoButtons({ song, tempos }: PlaylistEntry): Button[] {
    return tempos.map(({ label, bpm }) => ({
      label: `${label} ${bpm}`,
      active: () => (this.selection?.playback?.player.bpm ?? song.bpm) === bpm,
      onPress: () => this.ensurePlayer()?.setBpm(bpm),
    }));
  }

  private channelButtons(score: SongScore): Button[] {
    return score.channelLabels.map(({ id, label }) => ({
      label,
      active: () => !this.selection?.playback?.player.isMuted(id),
      onPress: () => this.ensurePlayer()?.toggleMute(id),
    }));
  }

  private addRow(row: ButtonRow, buttons: readonly Button[]): DrawnRow {
    // 누르는 소리가 들어 보려는 소리와 섞이지 않게 한다
    const silent = buttons.map((button) => ({ ...button, isSilent: true }));
    return { buttons, views: addButtonRow(this, row, silent) };
  }

  private ensurePlayer(): SongPlayer | null {
    if (!this.selection) return null;
    const { context, output: master } = this.ensureAudio();
    if (!this.selection.playback) {
      const output = context.createGain();
      output.connect(master);
      const synth = new ChipSynth(context, output);
      this.selection.playback = {
        player: new SongPlayer(context, synth, this.selection.score),
        output,
      };
    }
    return this.selection.playback.player;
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
    this.selection?.playback?.player.stop();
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
      active: () => true,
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

function dimInactive({ buttons, views }: DrawnRow): void {
  views.forEach((view, index) => view.setDimmed(!buttons[index]?.active()));
}
