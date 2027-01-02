import { describe, expect, it } from 'vitest';
import { creaseOf, drawLimb } from '../../art/limb.ts';
import { box } from '../../art/mask.ts';
import { Painter } from '../../art/painter.ts';
import { tone } from '../../art/ramps.ts';

describe('몸통에서 이어진 팔', () => {
  const LIMB = box(2, 2, 6, 12);
  const SHOULDER = box(0, 0, 10, 6);
  const p = new Painter(10, 16);
  drawLimb(p, LIMB, SHOULDER, { material: 'navy', base: 3, shadeWidth: 1 });

  it('어깨에는 선이 없다', () => {
    for (let y = 2; y < 6; y++) {
      for (let x = 2; x < 8; x++) expect(p.get(x, y)).toBe(tone('navy', 3));
    }
  });

  it('어깨 아래 가장자리에는 바탕보다 한 단계 어두운 주름만 남는다', () => {
    for (let y = 6; y < 14; y++) {
      expect(p.get(2, y)).toBe(tone('navy', 2));
      expect(p.get(7, y)).toBe(tone('navy', 2));
    }
  });

  it('가장 어두운 바탕에서도 주름 색이 있다', () => {
    expect(creaseOf(0)).toBe(0);
    expect(creaseOf(4)).toBe(3);
  });
});
