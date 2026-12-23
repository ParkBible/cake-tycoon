import type { SpriteSource } from './sprite.ts';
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
import { CREAM_ICONS, SHEET_ICONS, TOPPING_ICONS } from './sprites/ingredients.ts';
import { CAKE_STAND, OVEN_SPRITES, TRASH } from './sprites/kitchen.ts';
import { LOGO_SPRITES } from './sprites/logo.ts';
import { MINGU } from './sprites/mingu.ts';
import { ORDER_SPRITES } from './sprites/order.ts';
import { DAON_PORTRAITS } from './sprites/portraits/daon.ts';
import { MINGU_PORTRAITS } from './sprites/portraits/mingu.ts';
import { SAEMI_PORTRAITS } from './sprites/portraits/saemi.ts';
import { SAEMI } from './sprites/saemi.ts';
import { DECOR_SPRITES, SHOP_BACKDROPS, SIGN_SPRITES } from './sprites/shop.ts';
import { drawArena } from './sprites/stage/arena.ts';
import { STAGE_PROPS } from './sprites/stage/props.ts';
import { drawShopFront } from './sprites/stage/shopFront.ts';
import { RAIN, SHOP_INSIDES } from './sprites/stage/shopInside.ts';
import { TITLE_BACKDROP } from './sprites/stage/title.ts';
import { drawWard } from './sprites/stage/ward.ts';
import { UI_SPRITES } from './sprites/ui.ts';

/** 빌드할 그림 목록. 여기에 넣은 그림만 PNG로 나온다 */
export const SPRITES: readonly SpriteSource[] = [
  ...MINGU,
  ...SAEMI,
  ...DAON,
  ...MINGU_PORTRAITS,
  ...SAEMI_PORTRAITS,
  ...DAON_PORTRAITS,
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
  drawArena(),
  drawWard(),
  drawShopFront(),
  ...SHOP_INSIDES,
  ...RAIN,
  ...STAGE_PROPS,
  ...UI_SPRITES,
  TITLE_BACKDROP,
  ...LOGO_SPRITES,
  ...BIG_WORD_SPRITES,
];
