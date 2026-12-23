import type Phaser from 'phaser';
import { centeredRowLeft } from './rect';
import { SPRITE_KEYS } from './sprites';

/** width는 별 그림의 너비 (art/sprites/ui.ts) */
const STARS = {
  small: { full: SPRITE_KEYS.starFull, empty: SPRITE_KEYS.starEmpty, width: 14, gap: 4 },
  big: { full: SPRITE_KEYS.bigStarFull, empty: SPRITE_KEYS.bigStarEmpty, width: 36, gap: 8 },
} as const;

export interface StarRow {
  readonly centerX: number;
  readonly top: number;
  readonly size: keyof typeof STARS;
}

/** 별 한 줄. 받은 별은 금색으로, 못 받은 별은 비워서 놓는다 */
export function addStarRow(
  scene: Phaser.Scene,
  { centerX, top, size }: StarRow,
  earned: number,
  total: number,
): void {
  const { full, empty, width, gap } = STARS[size];
  const left = centeredRowLeft(centerX, total, width, gap);
  for (let i = 0; i < total; i++) {
    scene.add.image(left + i * (width + gap), top, i < earned ? full : empty).setOrigin(0);
  }
}
