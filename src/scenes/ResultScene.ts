import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import type { DayResult } from '../core/day';
import type { Stars } from '../core/scoring';
import { PixelText } from '../ui/PixelText';
import { rectCenterX, type Rect } from './game/layout';
import { COLORS, TEXT_COLORS, drawButton } from './game/placeholderArt';

// 정산 화면 배치 (640×360). 임시 그림이라 M5에서 다시 맞춘다
const TITLE_Y = 32;
const STARS = { top: 76, scale: 3, gap: 12, full: 0xffc845, empty: 0xe6c3cc } as const;
const MESSAGE_Y = 118;
const MONEY_Y = 140;
const GOALS_Y = 180;
const CUSTOMERS_Y = 198;
const BUTTON = { top: 252, width: 96, height: 24, gap: 16, labelY: 6 } as const;

const STAR_PIXELS = [
  '.....X.....',
  '....XXX....',
  '....XXX....',
  'XXXXXXXXXXX',
  '.XXXXXXXXX.',
  '..XXXXXXX..',
  '..XXXXXXX..',
  '.XXXX.XXXX.',
  '.XXX...XXX.',
  'XX.......XX',
];
const STAR_WIDTH = 11;

const MESSAGES: Record<Stars, string> = {
  0: '목표를 못 채웠어요',
  1: '목표 달성!',
  2: '잘했어요!',
  3: 'PERFECT!',
};

export class ResultScene extends Phaser.Scene {
  private result: DayResult | null = null;

  constructor() {
    super('Result');
  }

  init(result: DayResult): void {
    this.result = result;
  }

  create(): void {
    const result = this.result;
    if (!result) {
      this.scene.start('Title');
      return;
    }

    this.cameras.main.setBackgroundColor(COLORS.background);
    const g = this.add.graphics();
    const centerX = GAME_WIDTH / 2;

    this.addCenteredText(TITLE_Y, '영업 끝!', TEXT_COLORS.money, 2);
    this.drawStars(g, result.stars);
    const messageColor = result.stars === 0 ? TEXT_COLORS.angry : TEXT_COLORS.normal;
    this.addCenteredText(MESSAGE_Y, MESSAGES[result.stars], messageColor);
    this.addCenteredText(MONEY_Y, `번 돈 ${result.money}`, TEXT_COLORS.earned, 2);

    const [one, two, three] = result.goals;
    this.addCenteredText(GOALS_Y, `별 1개 ${one} · 2개 ${two} · 3개 ${three}`, TEXT_COLORS.normal);
    this.addCenteredText(
      CUSTOMERS_Y,
      `내준 손님 ${result.servedCount} · 놓친 손님 ${result.lostCount}`,
      TEXT_COLORS.normal,
    );

    const retry: Rect = {
      left: centerX - BUTTON.gap / 2 - BUTTON.width,
      top: BUTTON.top,
      width: BUTTON.width,
      height: BUTTON.height,
    };
    const toTitle: Rect = { ...retry, left: centerX + BUTTON.gap / 2 };
    // M3에서 날짜 선택 화면이 생기면 '타이틀로' 대신 '다음 날'로 바뀐다
    this.addButton(g, retry, '다시 하기', () => this.scene.start('Game'));
    this.addButton(g, toTitle, '타이틀로', () => this.scene.start('Title'));
    this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('Game'));
  }

  private drawStars(g: Phaser.GameObjects.Graphics, stars: Stars): void {
    const size = STAR_WIDTH * STARS.scale;
    const rowWidth = size * 3 + STARS.gap * 2;
    const rowLeft = Math.round(GAME_WIDTH / 2 - rowWidth / 2);
    for (let i = 0; i < 3; i++) {
      g.fillStyle(i < stars ? STARS.full : STARS.empty);
      const left = rowLeft + i * (size + STARS.gap);
      STAR_PIXELS.forEach((row, y) => {
        [...row].forEach((pixel, x) => {
          if (pixel !== 'X') return;
          g.fillRect(left + x * STARS.scale, STARS.top + y * STARS.scale, STARS.scale, STARS.scale);
        });
      });
    }
  }

  private addCenteredText(y: number, text: string, color: string, scale = 1): PixelText {
    return this.add
      .existing(new PixelText(this, { x: GAME_WIDTH / 2, y, text, color, scale }))
      .setOrigin(0.5, 0);
  }

  private addButton(
    g: Phaser.GameObjects.Graphics,
    rect: Rect,
    label: string,
    onPress: () => void,
  ): void {
    drawButton(g, rect, true, null);
    this.add
      .existing(
        new PixelText(this, {
          x: rectCenterX(rect),
          y: rect.top + BUTTON.labelY,
          text: label,
          color: TEXT_COLORS.normal,
        }),
      )
      .setOrigin(0.5, 0);
    this.add
      .zone(rect.left, rect.top, rect.width, rect.height)
      .setOrigin(0)
      .setInteractive({ useHandCursor: true })
      .on(Phaser.Input.Events.POINTER_DOWN, onPress);
  }
}
