import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../art/index.ts';
import { PALETTE } from '../../art/palette.ts';
import { validateSprite } from '../../art/sprite.ts';
import { CREAM_IDS, SHEET_IDS, TOPPING_IDS } from '../../src/data/recipes';
import { SPRITE_KEYS } from '../../src/ui/sprites';

const NAMES = SPRITES.map(({ name }) => name);

/** SPRITE_KEYS가 만들어 낼 수 있는 이름 전부 */
const USED_NAMES = Object.entries({
  ...SPRITE_KEYS,
  cakeSheet: SHEET_IDS.map(SPRITE_KEYS.cakeSheet),
  cakeCream: CREAM_IDS.map(SPRITE_KEYS.cakeCream),
  cakeTopping: TOPPING_IDS.map(SPRITE_KEYS.cakeTopping),
  sheetIcon: SHEET_IDS.map(SPRITE_KEYS.sheetIcon),
  creamIcon: CREAM_IDS.map(SPRITE_KEYS.creamIcon),
  toppingIcon: TOPPING_IDS.map(SPRITE_KEYS.toppingIcon),
}).flatMap(([, names]) => names);

describe('그림 목록', () => {
  it('화면이 쓰는 이름과 만드는 그림이 하나도 빠짐없이 짝이 맞는다', () => {
    expect([...USED_NAMES].sort()).toEqual([...NAMES].sort());
  });

  it('이름이 겹치는 그림이 없다', () => {
    expect(new Set(NAMES).size).toBe(NAMES.length);
  });

  it.each(SPRITES)('$name 은 그릴 수 있는 그림이다', (sprite) => {
    expect(() => validateSprite(sprite, PALETTE)).not.toThrow();
  });
});

describe('팔레트', () => {
  it('32색을 넘지 않는다', () => {
    expect(Object.keys(PALETTE).length).toBeLessThanOrEqual(32);
  });

  it('같은 색을 두 글자로 넣지 않는다', () => {
    const colors = Object.values(PALETTE);
    expect(new Set(colors).size).toBe(colors.length);
  });
});
