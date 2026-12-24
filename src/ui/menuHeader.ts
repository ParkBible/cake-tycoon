import type Phaser from 'phaser';
import type { ScreenShape } from '../config';
import { addPixelText } from './PixelText';
import { CORNER_BUTTON, topLineRight } from './cornerButton';
import type { Rect } from './rect';
import { screenShapeOf, screenSizeOf } from './screen';
import { SPRITE_KEYS } from './sprites';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS } from './theme';

// 메뉴 배경 그림(art/sprites/ui.ts)의 천장 띠에 적는다. 글자가 읽히게 무늬가 없는 자리다
const TITLE = { y: 3, scale: 2 } as const;
const COIN = { width: 12, height: 12, textGap: 4 } as const;

interface CoinLine {
  readonly top: number;
  readonly height: number;
  /** 모은 돈이 끝나는 자리 */
  right(screenWidth: number): number;
  /** 같은 줄 왼쪽 끝에 놓는 버튼의 위쪽 끝 */
  readonly buttonTop: number;
}
/** 모은 돈을 적는 줄 */
const COIN_LINES: Readonly<Record<ScreenShape, CoinLine>> = {
  // 화면 이름과 같은 줄. 스피커 버튼을 비켜 가고, 왼쪽 버튼은 스피커와 높이를 맞춘다
  wide: { top: 0, height: 40, right: topLineRight, buttonTop: CORNER_BUTTON.top },
  // 좁아서 화면 이름 아랫줄에 적고, 위에 있는 스피커 버튼과 오른쪽 끝을 맞춘다
  tall: {
    top: 40,
    height: 24,
    right: (screenWidth) => screenWidth - CORNER_BUTTON.marginRight,
    buttonTop: 40,
  },
};
const LEFT_BUTTON_MARGIN = 8;

export interface CoinCounter {
  setCoins(coins: number): void;
}

/** 메뉴 화면 뒤에 까는 가게 안. 천장 띠에 화면 이름을 적는다. 다른 것보다 먼저 그려야 뒤에 깔린다 */
export function addMenuBackdrop(scene: Phaser.Scene, title: string): void {
  scene.add.image(0, 0, SPRITE_KEYS.menuBackdrop(screenShapeOf(scene))).setOrigin(0);
  addPixelText(scene, {
    x: screenSizeOf(scene).width / 2,
    y: TITLE.y,
    text: title,
    color: TEXT_COLORS.accent,
    scale: TITLE.scale,
    align: 'center',
  });
}

/** 메뉴 배경에 모은 돈까지 적는다. 배경이 들어 있어서 이것도 가장 먼저 그린다 */
export function addMenuHeader(scene: Phaser.Scene, title: string, coins: number): CoinCounter {
  addMenuBackdrop(scene, title);
  const { top, height, right } = COIN_LINES[screenShapeOf(scene)];
  return addCoinCounter(scene, { top, height, right: right(screenSizeOf(scene).width) }, coins);
}

/** 모은 돈. right는 동전 그림이 끝나는 자리 */
export function addCoinCounter(
  scene: Phaser.Scene,
  { top, height, right }: { readonly top: number; readonly height: number; readonly right: number },
  coins: number,
): CoinCounter {
  const coinLeft = right - COIN.width;
  scene.add.image(coinLeft, top + (height - COIN.height) / 2, SPRITE_KEYS.coin).setOrigin(0);
  const coinsText = addPixelText(scene, {
    x: coinLeft - COIN.textGap,
    y: centeredTextY(top, height),
    text: '',
    color: TEXT_COLORS.earned,
    align: 'right',
  });
  const setCoins = (amount: number) => void coinsText.setText(`모은 돈 ${amount}`);
  setCoins(coins);
  return { setCoins };
}

/** 모은 돈과 같은 줄 왼쪽 끝에 놓는 버튼 자리 */
export function headerButtonRect(scene: Phaser.Scene, width: number): Rect {
  const { buttonTop } = COIN_LINES[screenShapeOf(scene)];
  return { left: LEFT_BUTTON_MARGIN, top: buttonTop, width, height: CORNER_BUTTON.height };
}
