import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../art/index.ts';
import { SCREEN_SHAPES } from '../../src/config';
import { ABILITY_IDS } from '../../src/data/abilities';
import {
  ALLEY_MARKS,
  ALLEY_PERSON_IDS,
  ALLEY_POSES,
  BORI_POSES,
  FIGHTER_POSES,
  FOE_POSES,
  FOLK_IDS,
  FOLK_MOODS,
  GANG_IDS,
  REPAIR_STATES,
  WALK_FRAMES,
} from '../../src/data/alley/cast';
import { TEA_SHADE_ENDS } from '../../src/data/alley/brewing';
import { CUTS, DIRECTIONS, LEMON_SHADES, WHISK, ZEST } from '../../src/data/alley/prep';
import { ROOM_IDS } from '../../src/data/alley/rooms';
import { SEAT_PART_IDS } from '../../src/data/alley/windowSeat';
import { BIG_WORD_IDS } from '../../src/data/bigWords';
import { CUSTOMER_LOOKS, CUSTOMER_MOODS } from '../../src/data/customers';
import { GLASS_STEPS } from '../../src/data/glass';
import {
  DAON_MOODS,
  DAON_OUTFITS,
  DAON_POSES,
  MINGU_MOODS,
  MINGU_OUTFITS,
  MINGU_POSES,
  SAEMI_MOODS,
  SAEMI_POSES,
} from '../../src/data/people';
import { RAIN_FRAMES } from '../../src/data/rain';
import { ANYTHING, CREAM_IDS, SHEET_IDS, TOPPING_IDS } from '../../src/data/recipes';
import { BACKDROP_IDS, LEMON_CAKES } from '../../src/data/story';
import { DECORATIONS } from '../../src/data/upgrades';
import { SPRITE_KEYS } from '../../src/ui/sprites';

/** SPRITE_KEYS가 만들어 낼 수 있는 이름 전부 */
const USED_NAMES = Object.entries({
  ...SPRITE_KEYS,
  cakeSheet: [...SHEET_IDS, ANYTHING].map(SPRITE_KEYS.cakeSheet),
  cakeCream: [...CREAM_IDS, ANYTHING].map(SPRITE_KEYS.cakeCream),
  cakeTopping: [...TOPPING_IDS, ANYTHING].map(SPRITE_KEYS.cakeTopping),
  sheetIcon: SHEET_IDS.map(SPRITE_KEYS.sheetIcon),
  creamIcon: CREAM_IDS.map(SPRITE_KEYS.creamIcon),
  toppingIcon: TOPPING_IDS.map(SPRITE_KEYS.toppingIcon),
  heartPiece: [SPRITE_KEYS.heartPiece('left'), SPRITE_KEYS.heartPiece('right')],
  decoration: DECORATIONS.map(SPRITE_KEYS.decoration),
  customer: CUSTOMER_LOOKS.flatMap((look) =>
    CUSTOMER_MOODS.map((mood) => SPRITE_KEYS.customer(look, mood)),
  ),
  mingu: MINGU_POSES.map(SPRITE_KEYS.mingu),
  saemi: SAEMI_POSES.map(SPRITE_KEYS.saemi),
  daon: DAON_POSES.map(SPRITE_KEYS.daon),
  minguStanding: MINGU_OUTFITS.flatMap((outfit) =>
    MINGU_MOODS.map((mood) => SPRITE_KEYS.minguStanding(outfit, mood)),
  ),
  saemiStanding: SAEMI_MOODS.map(SPRITE_KEYS.saemiStanding),
  daonStanding: DAON_OUTFITS.flatMap((outfit) =>
    DAON_MOODS.map((mood) => SPRITE_KEYS.daonStanding(outfit, mood)),
  ),
  stageBackdrop: BACKDROP_IDS.map(SPRITE_KEYS.stageBackdrop),
  seatPart: SEAT_PART_IDS.map(SPRITE_KEYS.seatPart),
  stageRain: RAIN_FRAMES.map(SPRITE_KEYS.stageRain),
  lemonCake: LEMON_CAKES.map(SPRITE_KEYS.lemonCake),
  alleyPerson: ALLEY_PERSON_IDS.flatMap((id) =>
    ALLEY_POSES.map((pose) => SPRITE_KEYS.alleyPerson(id, pose)),
  ),
  folkStanding: FOLK_IDS.flatMap((id) =>
    FOLK_MOODS.map((mood) => SPRITE_KEYS.folkStanding(id, mood)),
  ),
  minguFight: FIGHTER_POSES.map(SPRITE_KEYS.minguFight),
  foe: GANG_IDS.flatMap((id) => FOE_POSES.map((pose) => SPRITE_KEYS.foe(id, pose))),
  fleeing: GANG_IDS.flatMap((id) => WALK_FRAMES.map((it) => SPRITE_KEYS.fleeing(id, it))),
  bori: BORI_POSES.map(SPRITE_KEYS.bori),
  roomBackdrop: ROOM_IDS.map(SPRITE_KEYS.roomBackdrop),
  roomFurniture: ROOM_IDS.map(SPRITE_KEYS.roomFurniture),
  prepBowl: [...Array(WHISK.paces.length + 1).keys()].map(SPRITE_KEYS.prepBowl),
  prepLemon: LEMON_SHADES.map(SPRITE_KEYS.prepLemon),
  prepZest: [...Array(ZEST.faces.length + 1).keys()].map(SPRITE_KEYS.prepZest),
  prepBerry: DIRECTIONS.flatMap((tip) =>
    (['whole', ...CUTS] as const).map((form) => SPRITE_KEYS.prepBerry(tip, form)),
  ),
  teaCup: TEA_SHADE_ENDS.map((_, shade) => SPRITE_KEYS.teaCup(shade)),
  teaGlass: [...Array(GLASS_STEPS + 1).keys(), 'spilled' as const].map(SPRITE_KEYS.teaGlass),
  teaSign: REPAIR_STATES.map(SPRITE_KEYS.teaSign),
  flowerPot: REPAIR_STATES.map(SPRITE_KEYS.flowerPot),
  alleyMark: ALLEY_MARKS.map(SPRITE_KEYS.alleyMark),
  abilityIcon: ABILITY_IDS.map(SPRITE_KEYS.abilityIcon),
  bigWord: BIG_WORD_IDS.map(SPRITE_KEYS.bigWord),
  shopWall: SCREEN_SHAPES.map(SPRITE_KEYS.shopWall),
  shopKitchen: SCREEN_SHAPES.map(SPRITE_KEYS.shopKitchen),
  menuBackdrop: SCREEN_SHAPES.map(SPRITE_KEYS.menuBackdrop),
  titleLogo: SCREEN_SHAPES.map(SPRITE_KEYS.titleLogo),
}).flatMap(([, names]) => names);

describe('SPRITE_KEYS', () => {
  it('화면이 쓰는 이름과 만드는 그림이 하나도 빠짐없이 짝이 맞는다', () => {
    const made = SPRITES.map(({ name }) => name);
    expect([...USED_NAMES].sort()).toEqual(made.sort());
  });
});
