import type { SpriteSource } from './sprite.ts';
import { ALLEY_PEOPLE } from './sprites/alleyPeople.ts';
import { ALLEY_PROPS } from './sprites/alleyProps.ts';
import { ANIMALS } from './sprites/animals.ts';
import { BIG_WORD_SPRITES } from './sprites/bigWords.ts';
import { CAKE } from './sprites/cake.ts';
import {
  ANY_LAYERS,
  BURNT_SHEET,
  CREAM_LAYERS,
  SHEET_LAYERS,
  TOPPING_LAYERS,
} from './sprites/cakeLayers.ts';
import { CUSTOMERS } from './sprites/customers.ts';
import { DAON } from './sprites/daon.ts';
import { TEA_SPRITES } from './sprites/tea.ts';
import { drawTeahouseFurniture, drawTeahouseInside } from './sprites/stage/teahouse.ts';
import { drawShopFurniture } from './sprites/stage/worktop.ts';
import { PREP_SPRITES } from './sprites/prep.ts';
import { CREAM_ICONS, SHEET_ICONS, TOPPING_ICONS } from './sprites/ingredients.ts';
import { CAKE_STAND, OVEN_SPRITES, TRASH } from './sprites/kitchen.ts';
import { LOGO_SPRITES } from './sprites/logo.ts';
import { MINGU } from './sprites/mingu.ts';
import { MINGU_WALKS } from './sprites/minguWalk.ts';
import { ORDER_SPRITES } from './sprites/order.ts';
import { SAEMI } from './sprites/saemi.ts';
import { SAEMI_WALKS } from './sprites/saemiWalk.ts';
import { SHOP_BACKDROPS } from './sprites/shop.ts';
import { DECOR_SPRITES, SIGN_SPRITES } from './sprites/shopDecor.ts';
import { drawAlley, drawAlleyFront } from './sprites/stage/alley.ts';
import { drawArena } from './sprites/stage/arena.ts';
import { drawNightStreet } from './sprites/stage/nightStreet.ts';
import { STAGE_PROPS } from './sprites/stage/props.ts';
import { WINDOW_SEAT } from './sprites/stage/windowSeat.ts';
import { drawShopFront } from './sprites/stage/shopFront.ts';
import { RAIN, SHOP_INSIDES } from './sprites/stage/shopInside.ts';
import { TITLE_BACKDROP } from './sprites/stage/title.ts';
import { drawWard } from './sprites/stage/ward.ts';
import { DAON_STANDINGS } from './sprites/standing/daon.ts';
import { MINGU_STANDINGS } from './sprites/standing/mingu.ts';
import { FIGHT_SPRITES } from './sprites/fight.ts';
import { GANG_STANDINGS } from './sprites/standing/gang.ts';
import { HANGYEOL_STANDINGS } from './sprites/standing/hangyeol.ts';
import { NEIGHBOR_STANDINGS } from './sprites/standing/neighbors.ts';
import { SAEMI_STANDINGS } from './sprites/standing/saemi.ts';
import { UI_SPRITES } from './sprites/ui.ts';

/** 빌드할 그림 목록. 여기에 넣은 그림만 PNG로 나온다 */
export const SPRITES: readonly SpriteSource[] = [
  ...MINGU,
  ...SAEMI,
  ...DAON,
  ...MINGU_STANDINGS,
  ...SAEMI_STANDINGS,
  ...DAON_STANDINGS,
  ...NEIGHBOR_STANDINGS,
  ...GANG_STANDINGS,
  ...HANGYEOL_STANDINGS,
  CAKE,
  ...Object.values(SHEET_LAYERS),
  BURNT_SHEET,
  ...Object.values(CREAM_LAYERS),
  ...Object.values(TOPPING_LAYERS),
  ...ANY_LAYERS,
  ...Object.values(SHEET_ICONS),
  ...Object.values(CREAM_ICONS),
  ...Object.values(TOPPING_ICONS),
  ...OVEN_SPRITES,
  TRASH,
  CAKE_STAND,
  ...CUSTOMERS,
  ...ORDER_SPRITES,
  ...SHOP_BACKDROPS,
  ...DECOR_SPRITES,
  ...SIGN_SPRITES,
  drawAlley(),
  drawAlleyFront(),
  ...MINGU_WALKS,
  ...SAEMI_WALKS,
  ...ALLEY_PEOPLE,
  ...FIGHT_SPRITES,
  ...ANIMALS,
  ...ALLEY_PROPS,
  drawTeahouseInside(),
  drawTeahouseFurniture(),
  drawShopFurniture(),
  ...TEA_SPRITES,
  ...PREP_SPRITES,
  drawArena(),
  drawWard(),
  drawShopFront(),
  drawNightStreet(),
  ...SHOP_INSIDES,
  ...RAIN,
  ...STAGE_PROPS,
  ...WINDOW_SEAT,
  ...UI_SPRITES,
  TITLE_BACKDROP,
  ...LOGO_SPRITES,
  ...BIG_WORD_SPRITES,
];
