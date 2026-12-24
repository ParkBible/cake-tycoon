import type Phaser from 'phaser';
import { fillRect } from '../../ui/shapes';
import { paletteColor } from '../../ui/theme';

const COLORS = { filled: paletteColor('q'), left: paletteColor('P') } as const;

export interface DotsPlace {
  readonly left: number;
  readonly top: number;
  readonly size: number;
  readonly gap: number;
}

export function dotsWidth(count: number, { size, gap }: Pick<DotsPlace, 'size' | 'gap'>): number {
  return count * (size + gap) - gap;
}

/** 해야 하는 횟수만큼 점을 늘어놓고, 해낸 만큼 진하게 칠한다 */
export function drawDots(
  graphics: Phaser.GameObjects.Graphics,
  { left, top, size, gap }: DotsPlace,
  { count, filledCount }: { readonly count: number; readonly filledCount: number },
): void {
  for (let index = 0; index < count; index++) {
    const dot = { left: left + index * (size + gap), top, width: size, height: size };
    fillRect(graphics, dot, index < filledCount ? COLORS.filled : COLORS.left);
  }
}
