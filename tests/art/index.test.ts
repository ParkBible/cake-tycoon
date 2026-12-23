import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../art/index.ts';
import { PALETTE } from '../../art/palette.ts';
import { RAMP_PALETTE } from '../../art/ramps.ts';
import { validateSprite } from '../../art/sprite.ts';

describe('그림 목록', () => {
  it('이름이 겹치는 그림이 없다', () => {
    const names = SPRITES.map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(SPRITES)('$name 은 그릴 수 있는 그림이다', (sprite) => {
    expect(() => validateSprite(sprite, { ...PALETTE, ...RAMP_PALETTE })).not.toThrow();
  });
});
