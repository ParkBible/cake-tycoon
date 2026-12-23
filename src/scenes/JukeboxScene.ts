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
const PLAY = { top: 68, width: 120, height: 28, gap: 0 } as const;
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
  readonly player: SongPlayer;
  readonly sfxSynth: ChipSynth;
}

interface Button {
  readonly label: string;
  /** 진하게(켜짐) 그릴지 */
  readonly active: () => boolean;
  readonly onPress: () => void;
}

export class JukeboxScene extends Phaser.Scene {
  private audio: JukeboxAudio | null = null;

  constructor() {
    super('Jukebox');
  }

  create(): void {
    const entry = PLAYLIST[0];
    if (!entry) return;
    this.audio = null;
    this.cameras.main.setBackgroundColor(UI_COLORS.background);

    const score = new SongScore(entry.song);
    const centerX = GAME_WIDTH / 2;
    this.addText(centerX, TITLE_Y, '음악 듣기 · 시험판', TEXT_COLORS.accent, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);

    this.addText(centerX, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    this.addText(centerX, SFX_LABEL_Y, '효과음', TEXT_COLORS.normal);
    const rows = [
      { row: PLAY, buttons: [this.playButton(score)] },
      { row: TEMPO, buttons: this.tempoButtons(score, entry) },
      { row: CHANNEL, buttons: this.channelButtons(score) },
      ...this.sfxRows(score),
    ].map(({ row, buttons }) => {
      // 누르는 소리가 들어 보려는 소리와 섞이지 않게 한다
      const silent = buttons.map((button) => ({ ...button, isSilent: true }));
      return { buttons, views: addButtonRow(this, row, silent) };
    });
    HINTS.forEach((hint, index) =>
      this.addText(centerX, HINTS_TOP + index * HINT_LINE_HEIGHT, hint, TEXT_COLORS.normal),
    );

    const redraw = () => {
      for (const { buttons, views } of rows) dimInactive(buttons, views);
      const bpm = this.audio?.player.bpm ?? entry.song.bpm;
      const state = this.audio?.player.playing ? '재생 중' : '멈춤';
      songText.setText(`${entry.song.name} · ${bpm} BPM · ${state}`);
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, redraw);
    redraw();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.closeAudio());
  }

  private playButton(score: SongScore): Button {
    return {
      label: '재생 / 정지',
      active: () => true,
      onPress: () => {
        const { player } = this.ensureAudio(score);
        if (player.playing) player.stop();
        else player.start();
      },
    };
  }

  private tempoButtons(score: SongScore, entry: PlaylistEntry): Button[] {
    return entry.tempos.map(({ label, bpm }) => ({
      label: `${label} ${bpm}`,
      active: () => (this.audio?.player.bpm ?? entry.song.bpm) === bpm,
      onPress: () => this.ensureAudio(score).player.setBpm(bpm),
    }));
  }

  private channelButtons(score: SongScore): Button[] {
    return score.channelLabels.map(({ id, label }) => ({
      label,
      active: () => !this.audio?.player.isMuted(id),
      onPress: () => this.ensureAudio(score).player.toggleMute(id),
    }));
  }

  private sfxRows(score: SongScore): { row: ButtonRow; buttons: Button[] }[] {
    const sounds: readonly Sfx[] = Object.values(SFX);
    const buttons = sounds.map((sfx) => {
      let presses = 0;
      return {
        label: sfx.label,
        active: () => true,
        onPress: () => {
          const { context, sfxSynth } = this.ensureAudio(score);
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

  /**
   * 브라우저는 사람이 화면을 누른 뒤에만 소리를 낼 수 있게 한다.
   * 그래서 오디오는 처음 버튼을 눌렀을 때 만든다.
   */
  private ensureAudio(score: SongScore): JukeboxAudio {
    if (this.audio) return this.audio;
    const context = new AudioContext();
    const output = createMasterOutput(context);
    this.audio = {
      context,
      player: new SongPlayer(context, new ChipSynth(context, output), score),
      sfxSynth: new ChipSynth(context, output),
    };
    return this.audio;
  }

  private closeAudio(): void {
    this.audio?.player.stop();
    void this.audio?.context.close();
    this.audio = null;
  }

  private addText(x: number, y: number, text: string, color: string, scale = 1): PixelText {
    return addPixelText(this, { x, y, text, color, scale, align: 'center' });
  }
}

function dimInactive(buttons: readonly Button[], views: readonly TextButton[]): void {
  views.forEach((view, index) => view.setDimmed(!buttons[index]?.active()));
}
