import { describe, expect, it } from 'vitest';
import { PALETTE } from '../../art/palette.ts';

describe('PALETTE', () => {
  it('화면이 어수선해지지 않게 20색을 넘지 않는다', () => {
    expect(Object.keys(PALETTE).length).toBeLessThanOrEqual(20);
  });

  it('같은 색을 두 글자로 넣지 않는다', () => {
    const colors = Object.values(PALETTE);
    expect(new Set(colors).size).toBe(colors.length);
  });
});
