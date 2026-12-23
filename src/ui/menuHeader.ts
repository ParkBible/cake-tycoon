import type Phaser from 'phaser';
import type { ScreenShape } from '../config';
import { addPixelText } from './PixelText';
import { topLineRight } from './cornerButton';
import { screenShapeOf, screenSizeOf } from './screen';
import { SPRITE_KEYS } from './sprites';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS } from './theme';

// 메뉴 배경 그림(art/sprites/ui.ts)의 천장 띠에 적는다. 글자가 읽히게 무늬가 없는 자리다
const TITLE = { y: 3, scale: 2 } as const;
const COIN = { width: 12, height: 12, textGap: 4 } as const;

interface HeaderLine {
  readonly top: number;
  readonly height: number;
}
/** 모은 돈을 적는 줄. 가로 화면에서는 화면 이름과 같은 줄이고, 세로 화면에서는 좁아서 그 아랫줄이다 */
const COIN_LINES: Readonly<Record<ScreenShape, HeaderLine>> = {
  wide: { top: 0, height: 40 },
  tall: { top: 40, height: 24 },
};
/** 세로 화면에서 모은 돈과 화면 오른쪽 끝 사이. 위에 있는 스피커 버튼과 끝을 맞춘다 */
const TALL_COIN_RIGHT_MARGIN = 8;

export interface MenuHeader {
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
export function addMenuHeader(scene: Phaser.Scene, title: string, coins: number): MenuHeader {
  addMenuBackdrop(scene, title);
  const shape = screenShapeOf(scene);
  const { width } = screenSizeOf(scene);
  const { top, height } = COIN_LINES[shape];
  const right = shape === 'wide' ? topLineRight(width) : width - TALL_COIN_RIGHT_MARGIN;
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
