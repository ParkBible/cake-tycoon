import type Phaser from 'phaser';
import type { Cake } from '../../core/order';
import type { CreamId, SheetId, ToppingId } from '../../data/recipes';

// 임시 그림. 네모와 색만으로 그리고, M5에서 픽셀 아트로 바꾼다

export const COLORS = {
  background: 0xffe6ee,
  counter: 0xb07850,
  counterEdge: 0x8a5a3a,
  worktable: 0xf6e7d8,
  bubble: 0xfbe8f0,
  border: 0xd9a0b4,
  head: 0xf5d0b0,
  heartFull: 0xe8344e,
  heartEmpty: 0xe6c3cc,
  plate: 0xffffff,
  plateEdge: 0xc9c0c4,
  selection: 0xc2456e,
  trash: 0x9aa0a8,
  trashLid: 0x7a8088,
  oven: 0xb8b8c8,
  ovenEdge: 0x8a8a9a,
  ovenWindow: 0x3a3040,
  progressTrack: 0x5a5060,
  progressBaking: 0xffc845,
  progressDone: 0x6ccf6c,
  button: 0xfff8fb,
} as const;

export const TEXT_COLORS = {
  normal: '#5a3a48',
  money: '#c2456e',
  earned: '#c07800',
  angry: '#d0304a',
  hint: '#a08090',
} as const;

const CUSTOMER_COLORS = [0x7fb2e5, 0x9fd38a, 0xf0a860, 0xb894e0] as const;

export const SHEET_COLORS: Record<SheetId, number> = {
  vanilla: 0xf2c45a,
  choco: 0x6b3e26,
  matcha: 0x8fbf5a,
};

export const CREAM_COLORS: Record<CreamId, number> = {
  fresh: 0xffffff,
  choco: 0xa8683c,
  strawberry: 0xff9fbe,
};

export const TOPPING_COLORS: Record<ToppingId, number> = {
  strawberry: 0xff3355,
  cherry: 0x8b0a2a,
  blueberry: 0x3d55c8,
};

const HEART_PIXELS = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
export const HEART_WIDTH = 7;

export function customerColor(customerId: number): number {
  return CUSTOMER_COLORS[customerId % CUSTOMER_COLORS.length] ?? CUSTOMER_COLORS[0];
}

/** 선 두께만큼 안쪽으로 테두리를 그린다. strokeRect는 반 픽셀에 걸려서 흐려지기 쉽다 */
export function frameRect(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number,
  alpha = 1,
): void {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, width, 1);
  g.fillRect(x, y + height - 1, width, 1);
  g.fillRect(x, y + 1, 1, height - 2);
  g.fillRect(x + width - 1, y + 1, 1, height - 2);
}

export function drawHeart(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  color: number,
): void {
  g.fillStyle(color);
  HEART_PIXELS.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === 'X') g.fillRect(left + x, top + y, 1, 1);
    });
  });
}

/** 케이크를 층별로 쌓아 그린다. width는 16의 배수여야 픽셀이 딱 떨어진다 */
export function drawCake(
  g: Phaser.GameObjects.Graphics,
  cake: Cake,
  centerX: number,
  bottomY: number,
  width: number,
  alpha = 1,
): void {
  const unit = width / 16;
  const left = centerX - width / 2;

  g.fillStyle(SHEET_COLORS[cake.sheet], alpha);
  g.fillRect(left, bottomY - 6 * unit, width, 6 * unit);

  if (cake.cream !== null) {
    g.fillStyle(CREAM_COLORS[cake.cream], alpha);
    g.fillRect(left, bottomY - 8 * unit, width, 2 * unit);
  }

  if (cake.topping !== null) {
    g.fillStyle(TOPPING_COLORS[cake.topping], alpha);
    for (const offset of [3, 7, 11]) {
      g.fillRect(left + offset * unit, bottomY - 10 * unit, 2 * unit, 2 * unit);
    }
  }
}
