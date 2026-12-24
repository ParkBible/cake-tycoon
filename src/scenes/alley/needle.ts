import type Phaser from 'phaser';
import type { Rect } from '../../ui/rect';
import { fillRect } from '../../ui/shapes';

/** 막대 위아래로 조금씩 튀어나와야 어디를 짚는지 보인다 */
const NEEDLE = { width: 4, overhang: 4 } as const;

/** 놀이판의 막대에서 지금 어디쯤인지 짚는 바늘. part는 막대 왼쪽 끝이 0, 오른쪽 끝이 1 */
export function drawNeedle(
  graphics: Phaser.GameObjects.Graphics,
  bar: Rect,
  { part, color }: { readonly part: number; readonly color: number },
): void {
  const { width, overhang } = NEEDLE;
  const left = bar.left + Math.round(bar.width * part - width / 2);
  const height = bar.height + overhang * 2;
  fillRect(graphics, { left, top: bar.top - overhang, width, height }, color);
}
