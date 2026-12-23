import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { addPixelText } from './PixelText';
import { TEXT_COLORS } from './theme';

const TITLE_Y = 12;
const COINS = { marginX: 12, y: 18 } as const;

export interface MenuHeader {
  setCoins(coins: number): void;
}

/** 메뉴 화면 위쪽: 가운데에 화면 이름, 오른쪽에 모은 돈 */
export function addMenuHeader(scene: Phaser.Scene, title: string, coins: number): MenuHeader {
  addPixelText(scene, {
    x: GAME_WIDTH / 2,
    y: TITLE_Y,
    text: title,
    color: TEXT_COLORS.accent,
    scale: 2,
    align: 'center',
  });
  const coinsText = addPixelText(scene, {
    x: GAME_WIDTH - COINS.marginX,
    y: COINS.y,
    text: '',
    color: TEXT_COLORS.earned,
    align: 'right',
  });
  const setCoins = (amount: number) => void coinsText.setText(`모은 돈 ${amount}`);
  setCoins(coins);
  return { setCoins };
}
