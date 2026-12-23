import Phaser from 'phaser';
import { createMasterOutput, SongPlayer, SongScore } from '../audio/songPlayer';
import { ChipSynth } from '../audio/synth';
import { GAME_WIDTH } from '../config';
import { PLAYLIST, type PlaylistEntry } from '../data/music/playlist';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { addButtonRow, type TextButton } from '../ui/TextButton';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';

// 음악 듣기: 주소에 ?scene=jukebox 를 붙이면 열린다.
// 곡을 틀고, 템포를 바꾸고, 채널을 하나씩 꺼 보면서 어디가 거슬리는지 찾는다.
const TITLE_Y = 24;
const SONG_Y = 64;
const PLAY = { top: 96, width: 120, height: 28, gap: 0 } as const;
const TEMPO = { top: 146, width: 140, height: 24, gap: 16 } as const;
const CHANNEL_LABEL_Y = 198;
const CHANNEL = { top: 216, width: 76, height: 24, gap: 8 } as const;
const HINTS_TOP = 280;
const HINT_LINE_HEIGHT = 16;

const HINTS = [
  '느낌을 편하게 알려 주세요.',
  '예: 너무 빨라 / 멜로디가 슬퍼 / 드럼이 시끄러워',
  '소리가 안 나면 기기 무음 모드를 확인해 주세요.',
] as const;

interface Button {
  readonly label: string;
  /** 진하게(켜짐) 그릴지 */
  readonly active: () => boolean;
  readonly onPress: () => void;
}

export class JukeboxScene extends Phaser.Scene {
  private player: SongPlayer | null = null;
  private context: AudioContext | null = null;

  constructor() {
    super('Jukebox');
  }

  create(): void {
    const entry = PLAYLIST[0];
    if (!entry) return;
    this.player = null;
    this.context = null;
    this.cameras.main.setBackgroundColor(UI_COLORS.background);

    const score = new SongScore(entry.song);
    const centerX = GAME_WIDTH / 2;
    this.addText(centerX, TITLE_Y, '음악 듣기 · 시험판', TEXT_COLORS.accent, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);

    this.addText(centerX, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    const rows = [
      { row: PLAY, buttons: [this.playButton(score)] },
      { row: TEMPO, buttons: this.tempoButtons(score, entry) },
      { row: CHANNEL, buttons: this.channelButtons(score) },
    ].map(({ row, buttons }) => ({ buttons, views: addButtonRow(this, row, buttons) }));
    HINTS.forEach((hint, index) =>
      this.addText(centerX, HINTS_TOP + index * HINT_LINE_HEIGHT, hint, TEXT_COLORS.normal),
    );

    const redraw = () => {
      for (const { buttons, views } of rows) dimInactive(buttons, views);
      const bpm = this.player?.bpm ?? entry.song.bpm;
      const state = this.player?.playing ? '재생 중' : '멈춤';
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
        const player = this.ensurePlayer(score);
        if (player.playing) player.stop();
        else player.start();
      },
    };
  }

  private tempoButtons(score: SongScore, entry: PlaylistEntry): Button[] {
    return entry.tempos.map(({ label, bpm }) => ({
      label: `${label} ${bpm}`,
      active: () => (this.player?.bpm ?? entry.song.bpm) === bpm,
      onPress: () => this.ensurePlayer(score).setBpm(bpm),
    }));
  }

  private channelButtons(score: SongScore): Button[] {
    return score.channelLabels.map(({ id, label }) => ({
      label,
      active: () => !this.player?.isMuted(id),
      onPress: () => this.ensurePlayer(score).toggleMute(id),
    }));
  }

  /**
   * 브라우저는 사람이 화면을 누른 뒤에만 소리를 낼 수 있게 한다.
   * 그래서 오디오는 처음 버튼을 눌렀을 때 만든다.
   */
  private ensurePlayer(score: SongScore): SongPlayer {
    if (this.player) return this.player;
    const context = new AudioContext();
    this.context = context;
    this.player = new SongPlayer(
      context,
      new ChipSynth(context, createMasterOutput(context)),
      score,
    );
    return this.player;
  }

  private closeAudio(): void {
    this.player?.stop();
    void this.context?.close();
    this.player = null;
    this.context = null;
  }

  private addText(x: number, y: number, text: string, color: string, scale = 1): PixelText {
    return addPixelText(this, { x, y, text, color, scale, align: 'center' });
  }
}

function dimInactive(buttons: readonly Button[], views: readonly TextButton[]): void {
  views.forEach((view, index) => view.setDimmed(!buttons[index]?.active()));
}
