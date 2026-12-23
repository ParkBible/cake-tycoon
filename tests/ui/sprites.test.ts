import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../art/index.ts';
import { CUSTOMER_LOOKS, CUSTOMER_MOODS } from '../../src/data/customers';
import { MINGU_POSES, SAEMI_POSES } from '../../src/data/people';
import { CREAM_IDS, SHEET_IDS, TOPPING_IDS } from '../../src/data/recipes';
import { DECORATIONS } from '../../src/data/upgrades';
import { SPRITE_KEYS } from '../../src/ui/sprites';

/** SPRITE_KEYS가 만들어 낼 수 있는 이름 전부 */
const USED_NAMES = Object.entries({
  ...SPRITE_KEYS,
  cakeSheet: SHEET_IDS.map(SPRITE_KEYS.cakeSheet),
  cakeCream: CREAM_IDS.map(SPRITE_KEYS.cakeCream),
  cakeTopping: TOPPING_IDS.map(SPRITE_KEYS.cakeTopping),
  sheetIcon: SHEET_IDS.map(SPRITE_KEYS.sheetIcon),
  creamIcon: CREAM_IDS.map(SPRITE_KEYS.creamIcon),
  toppingIcon: TOPPING_IDS.map(SPRITE_KEYS.toppingIcon),
  decoration: DECORATIONS.map(SPRITE_KEYS.decoration),
  customer: CUSTOMER_LOOKS.flatMap((look) =>
    CUSTOMER_MOODS.map((mood) => SPRITE_KEYS.customer(look, mood)),
  ),
  mingu: MINGU_POSES.map(SPRITE_KEYS.mingu),
  saemi: SAEMI_POSES.map(SPRITE_KEYS.saemi),
}).flatMap(([, names]) => names);

describe('SPRITE_KEYS', () => {
  it('화면이 쓰는 이름과 만드는 그림이 하나도 빠짐없이 짝이 맞는다', () => {
    const made = SPRITES.map(({ name }) => name);
    expect([...USED_NAMES].sort()).toEqual(made.sort());
  });
});
