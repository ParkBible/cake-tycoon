import { describe, expect, it } from 'vitest';
import { RAMP_PALETTE, stepped, tone } from '../../art/ramps.ts';

describe('stepped', () => {
  it('같은 소재 안에서 정한 단계만큼 어둡거나 밝아진다', () => {
    expect(stepped(tone('rose', 3), -1)).toBe(tone('rose', 2));
    expect(stepped(tone('rose', 3), 1)).toBe(tone('rose', 4));
  });

  it('가장 어둡거나 밝은 단계를 넘어 다른 소재의 색이 되지 않는다', () => {
    expect(stepped(tone('rose', 1), -4)).toBe(tone('rose', 0));
    expect(stepped(tone('rose', 4), 2)).toBe(tone('rose', 4));
  });

  it('소재의 색이 아닌 글자는 그대로 둔다', () => {
    expect(stepped('K', -1)).toBe('K');
    expect(stepped('.', 1)).toBe('.');
  });
});

describe('RAMP_PALETTE', () => {
  it('소재마다 뒤 단계로 갈수록 밝다', () => {
    const brightness = (pixel: string): number => {
      const color = Number.parseInt((RAMP_PALETTE[pixel] ?? '#000000').slice(1), 16);
      return (color >> 16) * 0.3 + ((color >> 8) & 255) * 0.59 + (color & 255) * 0.11;
    };
    for (const material of ['cream', 'rose', 'sage', 'caramel', 'night', 'sky'] as const) {
      const steps = ([0, 1, 2, 3, 4] as const).map((step) => brightness(tone(material, step)));
      expect(steps).toEqual([...steps].sort((a, b) => a - b));
    }
  });
});
