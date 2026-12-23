import type Phaser from 'phaser';
import { TextButton } from '../ui/TextButton';
import { debugButtonArea } from './buttonPlacement';

const COINS_PER_PRESS = 500;
const BUTTON_WIDTH = 72;

/** 상점의 개발용 버튼. 며칠씩 장사하지 않고 업그레이드를 바로 사 볼 때 쓴다 */
export function attachShopDebug(scene: Phaser.Scene, addCoins: (amount: number) => void): void {
  scene.add.existing(
    new TextButton(scene, {
      rect: { ...debugButtonArea(scene), width: BUTTON_WIDTH },
      label: `돈 +${COINS_PER_PRESS}`,
      onPress: () => addCoins(COINS_PER_PRESS),
    }),
  );
}
