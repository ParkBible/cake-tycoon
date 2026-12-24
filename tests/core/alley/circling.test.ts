import { describe, expect, it } from 'vitest';
import { turnsBetween } from '../../../src/core/alley/circling';

const QUARTER = Math.PI / 2;

describe('원 그리기', () => {
  it('네 번 직각으로 꺾으면 한 바퀴다', () => {
    const sides = [0, QUARTER, QUARTER * 2, -QUARTER, 0];
    const turns = sides.slice(1).map((side, index) => turnsBetween(sides[index] ?? 0, side));
    expect(turns.reduce((sum, turn) => sum + turn, 0)).toBeCloseTo(1);
  });

  it('반대쪽으로 돌면 음수다', () => {
    expect(turnsBetween(0, -QUARTER)).toBeCloseTo(-0.25);
  });

  it('왔던 길로 되돌리는 것은 돈 것으로 치지 않는다', () => {
    expect(turnsBetween(0, Math.PI)).toBe(0);
    expect(turnsBetween(0.1, Math.PI)).toBe(0);
    expect(turnsBetween(-QUARTER, QUARTER)).toBe(0);
  });
});
