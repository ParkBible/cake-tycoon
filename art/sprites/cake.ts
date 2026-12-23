import { mirrorRows, outlined, recolor } from '../sprite.ts';
import { CREAM_COLORS, SHEET_COLORS, TOPPING_COLORS } from './flavors.ts';

// 딸기 생크림 케이크 한 판. 위에 딸기 셋, 옆면은 시트-크림-시트 두 층. 32×32
const LEFT_HALF = [
  '................',
  '................',
  '................',
  '..............FF',
  '.......FF....RRR',
  '......RRRR...RRR',
  '......RRRr...rRR',
  '.....crRRr...rRR',
  '...cCCrrrCCCCrrr',
  '..cCCCCCCCCCCCCC',
  '.cCCCCCCCCCCCCCC',
  '.cCCCCCCCCCCCCCC',
  '.ccCCCCCCCCCCCCC',
  '.CcCCcCCCcCCCCcC',
  '.VVVVVVVVVVVVVVV',
  '.vVVVVVVVVVVVVVV',
  '.vVVVVVVVVVVVVVV',
  '.CCCCCCCCCCCCCCC',
  '.cCCCCCCCCCCCCCC',
  '.VVVVVVVVVVVVVVV',
  '.vVVVVVVVVVVVVVV',
  '.vVVVVVVVVVVVVVV',
  '.vvVVVVVVVVVVVVV',
  '..vvvvvvvvvvvvvv',
  '.CCCCCCCCCCCCCCC',
  '..cccccccccccccc',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

export const CAKE = outlined(
  'cake',
  recolor(mirrorRows(LEFT_HALF), {
    ...TOPPING_COLORS.strawberry,
    ...SHEET_COLORS.vanilla,
    ...CREAM_COLORS.fresh,
  }),
);
