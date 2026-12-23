import Phaser from 'phaser';
import { createMasterOutput, SongPlayer, SongScore } from '../audio/songPlayer';
import { ChipSynth } from '../audio/synth';
import { GAME_WIDTH } from '../config';
import { PLAYLIST, type PlaylistEntry } from '../data/music/playlist';
import { PixelText } from '../ui/PixelText';
import { addHitZone } from '../ui/hitZone';
import { rectCenterX, type Rect } from '../ui/rect';
import { COLORS, TEXT_COLORS, drawButton } from './game/placeholderArt';

// 음악 듣기: 주소에 ?scene=jukebox 를 붙이면 열린다.
// 곡을 틀고, 템포를 바꾸고, 채널을 하나씩 꺼 보면서 어디가 거슬리는지 찾는다.
const TITLE_Y = 24;
const SONG_Y = 64;
const PLAY = { top: 96, width: 120, height: 28 } as const;
const TEMPO = { top: 146, width: 140, height: 24, gap: 16 } as const;
const CHANNEL_LABEL_Y = 198;
const CHANNEL = { top: 216, width: 76, height: 24, gap: 8 } as const;
const HINTS_TOP = 280;
const HINT_LINE_HEIGHT = 16;
const BUTTON_LABEL_Y = 6;

const HINTS = [
  '느낌을 편하게 알려 주세요.',
  '예: 너무 빨라 / 멜로디가 슬퍼 / 드럼이 시끄러워',
  '소리가 안 나면 기기 무음 모드를 확인해 주세요.',
] as const;

interface Button {
  readonly rect: Rect;
  /** 진하게(켜짐) 그릴지 */
  readonly active: () => boolean;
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
    this.cameras.main.setBackgroundColor(COLORS.background);

    const g = this.add.graphics();
    const score = new SongScore(entry.song);
    const centerX = GAME_WIDTH / 2;
    this.addText(centerX, TITLE_Y, '음악 듣기 · 시험판', TEXT_COLORS.money, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);

    const buttons = [
      ...this.addPlayButton(score),
      ...this.addTempoButtons(score, entry),
      ...this.addChannelButtons(score),
    ];
    HINTS.forEach((hint, index) =>
      this.addText(centerX, HINTS_TOP + index * HINT_LINE_HEIGHT, hint, TEXT_COLORS.normal),
    );

    const redraw = () => {
      g.clear();
      for (const button of buttons) drawButton(g, button.rect, button.active(), null);
      const bpm = this.player?.bpm ?? entry.song.bpm;
      const state = this.player?.playing ? '재생 중' : '멈춤';
      songText.setText(`${entry.song.name} · ${bpm} BPM · ${state}`);
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, redraw);
    redraw();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.closeAudio());
  }

  private addPlayButton(score: SongScore): Button[] {
    const rect: Rect = { ...PLAY, left: GAME_WIDTH / 2 - PLAY.width / 2 };
    return [
      this.addButton(
        rect,
        '재생 / 정지',
        () => true,
        () => {
          const player = this.ensurePlayer(score);
          if (player.playing) player.stop();
          else player.start();
        },
      ),
    ];
  }

  private addTempoButtons(score: SongScore, entry: PlaylistEntry): Button[] {
    const rowLeft = rowStart(entry.tempos.length, TEMPO.width, TEMPO.gap);
    return entry.tempos.map(({ label, bpm }, index) => {
      const rect: Rect = { ...TEMPO, left: rowLeft + index * (TEMPO.width + TEMPO.gap) };
      const isCurrent = () => (this.player?.bpm ?? entry.song.bpm) === bpm;
      return this.addButton(rect, `${label} ${bpm}`, isCurrent, () =>
        this.ensurePlayer(score).setBpm(bpm),
      );
    });
  }

  private addChannelButtons(score: SongScore): Button[] {
    this.addText(GAME_WIDTH / 2, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    const channels = score.channelLabels;
    const rowLeft = rowStart(channels.length, CHANNEL.width, CHANNEL.gap);
    return channels.map(({ id, label }, index) => {
      const rect: Rect = { ...CHANNEL, left: rowLeft + index * (CHANNEL.width + CHANNEL.gap) };
      const isOn = () => !this.player?.isMuted(id);
      return this.addButton(rect, label, isOn, () => this.ensurePlayer(score).toggleMute(id));
    });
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

  private addButton(rect: Rect, label: string, active: () => boolean, onPress: () => void): Button {
    this.addText(rectCenterX(rect), rect.top + BUTTON_LABEL_Y, label, TEXT_COLORS.normal);
    addHitZone(this, rect, onPress);
    return { rect, active };
  }

  private addText(x: number, y: number, text: string, color: string, scale = 1): PixelText {
    return this.add.existing(new PixelText(this, { x, y, text, color, scale })).setOrigin(0.5, 0);
  }
}

/** 버튼 count개를 가운데 정렬할 때 첫 버튼의 왼쪽 위치 */
function rowStart(count: number, width: number, gap: number): number {
  return Math.round(GAME_WIDTH / 2 - (width * count + gap * (count - 1)) / 2);
}
