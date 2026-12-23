import type Phaser from 'phaser';
import { DECORATIONS, type Decoration } from '../../data/upgrades';
import { addPixelText } from '../../ui/PixelText';
import { SPRITE_KEYS } from '../../ui/sprites';
import { centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS } from '../../ui/theme';
import { COUNTER_TOP, DECOR_CENTER_XS, SHOP_SIGN, VALANCE_BOTTOM } from './layout';

/** originY가 1이면 y에 올려놓고, 0이면 y에 매단다 */
const DECOR_PLACES: Readonly<Record<Decoration, { readonly y: number; readonly originY: 0 | 1 }>> =
  {
    'heart-pot': { y: COUNTER_TOP, originY: 1 },
    chandelier: { y: VALANCE_BOTTOM, originY: 0 },
  };

/** 가게 벽과 주방, 지금까지 산 꾸미기 물건. 손님과 접시보다 먼저 그려야 뒤에 깔린다 */
export function addShopBackdrop(scene: Phaser.Scene, decorLevel: number): void {
  scene.add.image(0, 0, SPRITE_KEYS.shopWall).setOrigin(0);
  scene.add.image(0, COUNTER_TOP, SPRITE_KEYS.shopKitchen).setOrigin(0);
  for (const decoration of DECORATIONS.slice(0, decorLevel)) {
    const { y, originY } = DECOR_PLACES[decoration];
    for (const centerX of DECOR_CENTER_XS) {
      scene.add.image(centerX, y, SPRITE_KEYS.decoration(decoration)).setOrigin(0.5, originY);
    }
  }
}

/** 카운터 앞에 거는 간판. 양 끝 그림 사이를 가게 이름 길이만큼 채운다 */
export function addShopSign(scene: Phaser.Scene, shopName: string): void {
  const { centerX, top, height, faceHeight, endWidth } = SHOP_SIGN;
  const middle = scene.add.tileSprite(0, top, 0, 0, SPRITE_KEYS.shopSignMiddle).setOrigin(0);
  const label = addPixelText(scene, {
    x: 0,
    y: centeredTextY(top, faceHeight),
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
