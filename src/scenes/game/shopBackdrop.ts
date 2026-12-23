import type Phaser from 'phaser';
import { decorationsAt, type Decoration } from '../../data/upgrades';
import { addPixelText } from '../../ui/PixelText';
import { screenShapeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS } from '../../ui/theme';
import { SHOP_SIGN, type KitchenLayout } from './layout';

/** originY가 1이면 y에 올려놓고, 0이면 y에 매단다 */
function decorPlace(decoration: Decoration, { counterTop, valanceBottom }: KitchenLayout) {
  switch (decoration) {
    case 'heart-pot':
      return { y: counterTop, originY: 1 };
    case 'chandelier':
      return { y: valanceBottom, originY: 0 };
  }
}

/** 가게 벽과 주방, 지금까지 산 꾸미기 물건. 손님과 접시보다 먼저 그려야 뒤에 깔린다 */
export function addShopBackdrop(
  scene: Phaser.Scene,
  layout: KitchenLayout,
  decorLevel: number,
): void {
  const shape = screenShapeOf(scene);
  scene.add.image(0, 0, SPRITE_KEYS.shopWall(shape)).setOrigin(0);
  scene.add.image(0, layout.counterTop, SPRITE_KEYS.shopKitchen(shape)).setOrigin(0);
  for (const decoration of decorationsAt(decorLevel)) {
    const { y, originY } = decorPlace(decoration, layout);
    for (const centerX of layout.decorCenterXs) {
      scene.add.image(centerX, y, SPRITE_KEYS.decoration(decoration)).setOrigin(0.5, originY);
    }
  }
}

/** 카운터 앞에 거는 간판. 양 끝 그림 사이를 가게 이름 길이만큼 채운다 */
export function addShopSign(
  scene: Phaser.Scene,
  { screen, counterTop: top }: KitchenLayout,
  shopName: string,
): void {
  const { height, faceHeight, endWidth } = SHOP_SIGN;
  const middle = scene.add.tileSprite(0, top, 0, 0, SPRITE_KEYS.shopSignMiddle).setOrigin(0);
  const label = addPixelText(scene, {
    x: 0,
    y: centeredTextY(top, faceHeight),
    text: shopName,
    color: TEXT_COLORS.accent,
  });
  const left = Math.round((screen.width - label.width) / 2);
  label.setX(left);
  middle.setX(left).setSize(label.width, height);
  scene.add.image(left - endWidth, top, SPRITE_KEYS.shopSignEnd).setOrigin(0);
  scene.add
    .image(left + label.width, top, SPRITE_KEYS.shopSignEnd)
    .setOrigin(0)
    .setFlipX(true);
}
