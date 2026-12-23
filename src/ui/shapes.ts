import type Phaser from 'phaser';
import { centeredRowLeft, expandRect, type Rect } from './rect';
import { DISABLED_ALPHA, UI_COLORS } from './theme';

// 네모와 픽셀 무늬로 그리는 공용 그림 조각

type Graphics = Phaser.GameObjects.Graphics;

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
/** 1배로 그린 별의 너비 */
const STAR_WIDTH = 11;

export const HEART_PIXELS = [
  '.XX.XX.',
  'XXXXXXX',
  'XXXXXXX',
  '.XXXXX.',
  '..XXX..',
  '...X...',
] as const;
export const CROWN_PIXELS = ['X..X..X', 'XX.X.XX', 'XXXXXXX', 'XXXXXXX'] as const;

export function fillRect(g: Graphics, rect: Rect, color: number, alpha = 1): void {
  g.fillStyle(color, alpha);
  g.fillRect(rect.left, rect.top, rect.width, rect.height);
}

/** 1px 테두리를 안쪽으로 그린다. strokeRect는 반 픽셀에 걸려서 흐려지기 쉽다 */
export function frameRect(g: Graphics, rect: Rect, color: number, alpha = 1): void {
  const { left, top, width, height } = rect;
  g.fillStyle(color, alpha);
  g.fillRect(left, top, width, 1);
  g.fillRect(left, top + height - 1, width, 1);
  g.fillRect(left, top + 1, 1, height - 2);
  g.fillRect(left + width - 1, top + 1, 1, height - 2);
}

/** 네모 안쪽으로 thickness만큼 두꺼운 테두리를 그린다 */
export function drawThickFrame(g: Graphics, rect: Rect, thickness: number, color: number): void {
  for (let i = 0; i < thickness; i++) {
    frameRect(g, expandRect(rect, { horizontal: -i, vertical: -i }), color);
  }
}

/** 'X'로 적은 픽셀 그림을 scale 배로 그린다 */
export function drawPixelPattern(
  g: Graphics,
  pattern: readonly string[],
  left: number,
  top: number,
  color: number,
  scale: number,
): void {
  g.fillStyle(color);
  pattern.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === 'X') g.fillRect(left + x * scale, top + y * scale, scale, scale);
    });
  });
}

/** 버튼과 카드의 바탕과 테두리 */
export function drawPanel(g: Graphics, rect: Rect, enabled: boolean): void {
  const alpha = enabled ? 1 : DISABLED_ALPHA;
  fillRect(g, rect, UI_COLORS.button, alpha);
  frameRect(g, rect, UI_COLORS.border, alpha);
}

export interface StarRow {
  readonly centerX: number;
  readonly top: number;
  readonly gap: number;
  readonly scale: number;
}

/** 별 한 줄. 받은 별은 채워서, 못 받은 별은 흐리게 */
export function drawStarRow(g: Graphics, row: StarRow, earned: number, total: number): void {
  const starWidth = STAR_WIDTH * row.scale;
  const rowLeft = centeredRowLeft(row.centerX, total, starWidth, row.gap);
  for (let i = 0; i < total; i++) {
    const color = i < earned ? UI_COLORS.starFull : UI_COLORS.starEmpty;
    drawPixelPattern(
      g,
      STAR_PIXELS,
      rowLeft + i * (starWidth + row.gap),
      row.top,
      color,
      row.scale,
    );
  }
}
