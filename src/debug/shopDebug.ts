import type Phaser from 'phaser';
import { GAME_HEIGHT } from '../config';
import { TextButton } from '../ui/TextButton';

const COINS_PER_PRESS = 500;
/** 화면 왼쪽 아래. 하루 장사 화면의 디버그 버튼과 같은 자리 */
const BUTTON = { left: 12, width: 72, height: 20, bottomMargin: 8 } as const;

/** 상점의 개발용 버튼. 며칠씩 장사하지 않고 업그레이드를 바로 사 볼 때 쓴다 */
export function attachShopDebug(scene: Phaser.Scene, addCoins: (amount: number) => void): void {
  const top = GAME_HEIGHT - BUTTON.bottomMargin - BUTTON.height;
  scene.add.existing(
    new TextButton(scene, {
      rect: { left: BUTTON.left, top, width: BUTTON.width, height: BUTTON.height },
      label: `돈 +${COINS_PER_PRESS}`,
      onPress: () => addCoins(COINS_PER_PRESS),
    }),
  );
}
