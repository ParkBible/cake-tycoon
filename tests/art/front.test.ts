import { describe, expect, it } from 'vitest';
import { MINGU_BUILD, type Build } from '../../art/figure.ts';
import { frontArm, frontArms, frontLegs, hanging } from '../../art/front.ts';
import type { MiniCanvas } from '../../art/mini.ts';
import { Painter } from '../../art/painter.ts';
import { tone } from '../../art/ramps.ts';
import { TRANSPARENT } from '../../art/sprite.ts';

const CANVAS: MiniCanvas = { width: 48, height: 56, centerX: 24, groundY: 54 };
const BUILD: Build = MINGU_BUILD;
const CLOTHES = { sleeve: 'navy', sleeveLength: 0.3 } as const;

const isPainted = (p: Painter, x: number, y: number): boolean => p.get(x, y) !== TRANSPARENT;
function expectMirrored(p: Painter): void {
  for (let y = 0; y < CANVAS.height; y++) {
    for (let x = 0; x < CANVAS.centerX; x++) {
      expect(isPainted(p, x, y)).toBe(isPainted(p, 2 * CANVAS.centerX - 1 - x, y));
    }
  }
}

describe('앞을 보고 선 팔다리', () => {
  it('두 팔은 서로 뒤집은 모양이다', () => {
    const p = new Painter(CANVAS.width, CANVAS.height);
    for (const arm of frontArms(CANVAS, BUILD, hanging(BUILD), CLOTHES)) arm(p);
    expectMirrored(p);
  });

  it('두 다리는 서로 뒤집은 모양이고, 신발이 땅에 닿는다', () => {
    const p = new Painter(CANVAS.width, CANVAS.height);
    frontLegs(CANVAS, BUILD, { leg: 'night', shoe: 'choco' })(p);
    expectMirrored(p);
    expect(isPainted(p, CANVAS.centerX + 4, CANVAS.groundY - 1)).toBe(true);
    expect(isPainted(p, CANVAS.centerX + 4, CANVAS.groundY)).toBe(false);
  });

  it('팔이 닿지 않는 자리에 손을 두면 그리지 않고 알려 준다', () => {
    expect(() => frontArm(CANVAS, BUILD, 1, { hand: [24, 20] }, CLOTHES)).toThrow('손이 닿지 않는');
  });

  it('소매 밝기를 정하면 팔의 밝기와 따로 칠한다', () => {
    const p = new Painter(CANVAS.width, CANVAS.height);
    frontArm(CANVAS, BUILD, 1, hanging(BUILD), { ...CLOTHES, sleeveBase: 2 })(p);
    const [x, y] = BUILD.shoulder;
    expect(p.get(Math.floor(CANVAS.centerX + x), Math.floor(y))).toBe(tone('navy', 2));
  });
});
