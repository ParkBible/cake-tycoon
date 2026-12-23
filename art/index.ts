import type { SpriteSource } from './sprite.ts';
import { CAKE } from './sprites/cake.ts';
import {
  CAKE_CREAM_FRESH,
  CAKE_SHEET_VANILLA,
  CAKE_TOPPING_STRAWBERRY,
} from './sprites/cakeLayers.ts';
import { MINGU } from './sprites/mingu.ts';
import { SAEMI } from './sprites/saemi.ts';

/** 빌드할 그림 목록. 여기에 넣은 그림만 public/assets/generated/에 PNG로 나온다 */
export const SPRITES: readonly SpriteSource[] = [
  MINGU,
  SAEMI,
  CAKE,
  CAKE_SHEET_VANILLA,
  CAKE_CREAM_FRESH,
  CAKE_TOPPING_STRAWBERRY,
];

export interface GalleryItem {
  readonly label: string;
  /** 같은 자리에 아래부터 겹쳐 그릴 그림 이름들 */
  readonly layers: readonly string[];
}

/** 그림 모아보기에 나란히 놓을 것. 층별 케이크는 세 층을 겹친 모습으로 보여 준다 */
export const GALLERY: readonly GalleryItem[] = [
  { label: '민구', layers: [MINGU.name] },
  { label: '새미', layers: [SAEMI.name] },
  { label: '케이크 한 판', layers: [CAKE.name] },
  {
    label: '층별 케이크',
    layers: [CAKE_SHEET_VANILLA.name, CAKE_CREAM_FRESH.name, CAKE_TOPPING_STRAWBERRY.name],
  },
];
