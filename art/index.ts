import type { SpriteSource } from './sprite.ts';
import { cake } from './sprites/cake.ts';
import { mingu } from './sprites/mingu.ts';
import { saemi } from './sprites/saemi.ts';

/** 빌드할 그림 목록. 여기에 넣은 그림만 public/assets/generated/에 PNG로 나온다 */
export const SPRITES: readonly SpriteSource[] = [mingu, saemi, cake];
