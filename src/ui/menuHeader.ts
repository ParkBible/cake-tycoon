import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { addPixelText } from './PixelText';
import { SPRITE_KEYS } from './sprites';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS } from './theme';

/** 메뉴 배경 그림(art/sprites/ui.ts)의 천장 띠 높이. 글자가 읽히게 무늬가 없는 자리다 */
const HEADER_HEIGHT = 40;
const TITLE = { y: 3, scale: 2 } as const;
const COIN = { right: 12, top: 14, width: 12, textGap: 4 } as const;

export interface MenuHeader {
  setCoins(coins: number): void;
}

/** 메뉴 화면 뒤에 까는 가게 안. 다른 것보다 먼저 그려야 뒤에 깔린다 */
export function addMenuBackdrop(scene: Phaser.Scene): void {
  scene.add.image(0, 0, SPRITE_KEYS.menuBackdrop).setOrigin(0);
}

/** 천장 띠 가운데에 놓는 화면 이름 */
export function addMenuTitle(scene: Phaser.Scene, title: string): void {
  addPixelText(scene, {
    x: GAME_WIDTH / 2,
    y: TITLE.y,
    text: title,
    color: TEXT_COLORS.accent,
    scale: TITLE.scale,
    align: 'center',
  });
}

/** 메뉴 화면 위쪽: 가운데에 화면 이름, 오른쪽에 모은 돈 */
export function addMenuHeader(scene: Phaser.Scene, title: string, coins: number): MenuHeader {
  addMenuTitle(scene, title);
  const coinLeft = GAME_WIDTH - COIN.right - COIN.width;
  scene.add.image(coinLeft, COIN.top, SPRITE_KEYS.coin).setOrigin(0);
  const coinsText = addPixelText(scene, {
    x: coinLeft - COIN.textGap,
    y: centeredTextY(0, HEADER_HEIGHT),
    text: '',
    color: TEXT_COLORS.earned,
    align: 'right',
  });
  const setCoins = (amount: number) => void coinsText.setText(`모은 돈 ${amount}`);
  setCoins(coins);
  return { setCoins };
}
