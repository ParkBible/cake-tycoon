import Phaser from 'phaser';
import { MASTER_VOLUME, SongPlayer, SongScore } from '../audio/songPlayer';
import { ChipSynth } from '../audio/synth';
import { GAME_WIDTH } from '../config';
import { SHOP_DAY, SHOP_DAY_RUSH_BPM } from '../data/music/shopDay';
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
const HINTS_Y = [280, 296, 312] as const;
const LABEL_Y = 6;

const CHANNEL_NAMES: Readonly<Record<string, string>> = {
  melody: '멜로디',
  arpeggio: '화음',
  bass: '베이스',
  drums: '드럼',
};

interface Button {
  readonly rect: Rect;
  readonly label: PixelText;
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
    this.player = null;
    this.context = null;
    this.cameras.main.setBackgroundColor(COLORS.background);
    const g = this.add.graphics();
    const score = new SongScore(SHOP_DAY);
    const centerX = GAME_WIDTH / 2;

    this.addText(centerX, TITLE_Y, '음악 듣기 · 시험판', TEXT_COLORS.money, 2);
    const songText = this.addText(centerX, SONG_Y, '', TEXT_COLORS.normal);
    const buttons: Button[] = [];
    const redraw = () => {
      g.clear();
      for (const button of buttons) drawButton(g, button.rect, button.active(), null);
      const bpm = this.player?.bpm ?? SHOP_DAY.bpm;
      songText.setText(
        `${SHOP_DAY.name} · ${bpm} BPM · ${this.player?.playing ? '재생 중' : '멈춤'}`,
      );
    };

    const playRect: Rect = { ...PLAY, left: centerX - PLAY.width / 2 };
    const playButton = this.addButton(
      playRect,
      '재생 / 정지',
      () => true,
      () => {
        const player = this.ensurePlayer(score);
        if (player.playing) player.stop();
        else player.start();
      },
    );
    buttons.push(playButton);

    const tempos = [
      { label: `기본 ${SHOP_DAY.bpm}`, bpm: SHOP_DAY.bpm },
      { label: `마감 임박 ${SHOP_DAY_RUSH_BPM}`, bpm: SHOP_DAY_RUSH_BPM },
    ];
    const tempoRowWidth = TEMPO.width * tempos.length + TEMPO.gap * (tempos.length - 1);
    tempos.forEach(({ label, bpm }, index) => {
      const rect: Rect = {
        ...TEMPO,
        left: centerX - tempoRowWidth / 2 + index * (TEMPO.width + TEMPO.gap),
      };
      buttons.push(
        this.addButton(
          rect,
          label,
          () => (this.player?.bpm ?? SHOP_DAY.bpm) === bpm,
          () => {
            this.ensurePlayer(score).setBpm(bpm);
          },
        ),
      );
    });

    this.addText(centerX, CHANNEL_LABEL_Y, '눌러서 채널 켜고 끄기', TEXT_COLORS.normal);
    const ids = score.channelIds;
    const channelRowWidth = CHANNEL.width * ids.length + CHANNEL.gap * (ids.length - 1);
    ids.forEach((id, index) => {
      const rect: Rect = {
        ...CHANNEL,
        left: centerX - channelRowWidth / 2 + index * (CHANNEL.width + CHANNEL.gap),
      };
      buttons.push(
        this.addButton(
          rect,
          CHANNEL_NAMES[id] ?? id,
          () => !this.player?.isMuted(id),
          () => {
            this.ensurePlayer(score).toggleMute(id);
          },
        ),
      );
    });

    [
      '느낌을 편하게 알려 주세요.',
      '예: 너무 빨라 / 멜로디가 슬퍼 / 드럼이 시끄러워',
      '소리가 안 나면 기기 무음 모드를 확인해 주세요.',
    ].forEach((hint, index) =>
      this.addText(centerX, HINTS_Y[index] ?? 0, hint, TEXT_COLORS.normal),
    );

    this.input.on(Phaser.Input.Events.POINTER_UP, redraw);
    redraw();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.closeAudio());
  }

  /**
   * 브라우저는 사람이 화면을 누른 뒤에만 소리를 낼 수 있게 한다.
   * 그래서 오디오는 처음 버튼을 눌렀을 때 만든다.
   */
  private ensurePlayer(score: SongScore): SongPlayer {
    if (this.player) return this.player;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(context.destination);
    this.context = context;
    this.player = new SongPlayer(context, new ChipSynth(context, master), score);
    return this.player;
  }

  private closeAudio(): void {
    this.player?.stop();
    void this.context?.close();
    this.player = null;
    this.context = null;
  }

  private addButton(rect: Rect, label: string, active: () => boolean, onPress: () => void): Button {
    const text = this.addText(rectCenterX(rect), rect.top + LABEL_Y, label, TEXT_COLORS.normal);
    addHitZone(this, rect, onPress);
    return { rect, label: text, active };
  }

  private addText(x: number, y: number, text: string, color: string, scale = 1): PixelText {
    return this.add.existing(new PixelText(this, { x, y, text, color, scale })).setOrigin(0.5, 0);
  }
}
