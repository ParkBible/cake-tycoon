import { mirrorRows, type SpriteSource } from '../sprite.ts';

// 딸기 생크림 케이크 한 판. 위에 딸기 셋, 옆면은 시트-크림-시트 두 층. 32×32
const LEFT_HALF = [
  '................',
  '................',
  '................',
  '..............FF',
  '.......FF....QQQ',
  '......QQQQ...QQQ',
  '......QQQq...qQQ',
  '.....cqQQq...qQQ',
  '...cCCqqqCCCCqqq',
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
  '.WWWWWWWWWWWWWWW',
  '..cccccccccccccc',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

export const cake: SpriteSource = {
  name: 'cake',
  outline: true,
  rows: mirrorRows(LEFT_HALF),
};
