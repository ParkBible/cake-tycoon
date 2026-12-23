import type Phaser from 'phaser';
import { addPixelText } from '../../ui/PixelText';
import { SPRITE_KEYS } from '../../ui/sprites';
import { centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS } from '../../ui/theme';
import { CHANDELIER_TOP, COUNTER_TOP, DECOR_CENTER_XS, SHOP_SIGN } from './layout';

type Scene = Phaser.Scene;

/** 꾸미기를 한 단계 살 때마다 가게에 더 놓이는 것. src/data/upgrades.ts의 decor와 순서가 같다 */
const DECOR_STEPS: readonly ((scene: Scene) => void)[] = [
  (scene) => {
    for (const centerX of DECOR_CENTER_XS) {
      scene.add.image(centerX, COUNTER_TOP, SPRITE_KEYS.heartPot).setOrigin(0.5, 1);
    }
  },
  (scene) => {
    for (const centerX of DECOR_CENTER_XS) {
      scene.add.image(centerX, CHANDELIER_TOP, SPRITE_KEYS.chandelier).setOrigin(0.5, 0);
    }
  },
];

/** 가게 벽과 주방, 지금까지 산 꾸미기 물건. 손님과 접시보다 먼저 그려야 뒤에 깔린다 */
export function addShopBackdrop(scene: Scene, decorLevel: number): void {
  scene.add.image(0, 0, SPRITE_KEYS.shopWall).setOrigin(0);
  scene.add.image(0, COUNTER_TOP, SPRITE_KEYS.shopKitchen).setOrigin(0);
  for (const addDecor of DECOR_STEPS.slice(0, decorLevel)) addDecor(scene);
}

/** 카운터 앞에 거는 간판. 양 끝 그림 사이를 가게 이름 길이만큼 채운다 */
export function addShopSign(scene: Scene, shopName: string): void {
  const { centerX, top, height, endWidth } = SHOP_SIGN;
  const middle = scene.add.tileSprite(0, top, 0, 0, SPRITE_KEYS.shopSignMiddle).setOrigin(0);
  const label = addPixelText(scene, {
    x: 0,
    y: centeredTextY(top, height),
    text: shopName,
    color: TEXT_COLORS.accent,
  });
  const left = Math.round(centerX - label.width / 2);
  label.setX(left);
  middle.setX(left).setSize(label.width, height);
  scene.add.image(left - endWidth, top, SPRITE_KEYS.shopSignEnd).setOrigin(0);
  scene.add
    .image(left + label.width, top, SPRITE_KEYS.shopSignEnd)
    .setOrigin(0)
    .setFlipX(true);
}
