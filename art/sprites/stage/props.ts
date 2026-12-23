import { PixelCanvas } from '../../canvas.ts';
import { outlined, type SpriteSource } from '../../sprite.ts';

// 이야기 장면에 놓이는 물건. 사람처럼 배경 앞에 나와 있어서 테두리를 두른다

/** 새미가 사 온 레몬 파운드 케이크. 위에 흰 설탕옷과 레몬, 오른쪽은 자른 면이다 */
const LEMON_CAKE_LOAF = outlined('lemon-cake-loaf', [
  '................................',
  '.........vvvv...vvvv............',
  '........vVCCVv.vVCCVv...........',
  '....CCCCvCVVCvCvCVVCvCCCCC......',
  '..CCCCCCvVCCVvCvVCCVvCCCCCC.VV..',
  '..CCCCCCCvvvvCCCvvvvCCCCCCCVVVV.',
  '..CCCCCCCCCCCCCCCCCCCCCCCCcVVVV.',
  '..CCLCCCCLLCCCLCCCCCLLCCCLcVVVV.',
  '..LCLLCCLLLLCLLLCCCLLLLCLLyVVVV.',
  '..LLLLLLLLLLLLLLLLLLLLLLLLyVVVV.',
  '..YLLLLLLLLLLLLLLLLLLLLLLLyVVVv.',
  '..YYLLLLLLLLLLLLLLLLLLLLLYyVVvv.',
  '...YYYYYYYYYYYYYYYYYYYYYYYyyyy..',
  '.CCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.',
  '...ccccccccccccccccccccccccccc..',
  '................................',
]);

/** 접시에 담은 한 조각. 자른 면이 이쪽을 본다 */
const LEMON_CAKE_SLICE = outlined('lemon-cake-slice', [
  '........................',
  '..........vvvv..........',
  '.........vVCCVv.........',
  '......CCCvCVVCvCCC......',
  '.....CCCCvVCCVvCCCc.....',
  '.....CCVCCvvvvCCVCc.....',
  '.....LVVVVVVVVVVVVy.....',
  '.....LVVVVVVVvVVVVy.....',
  '.....LVVvVVVVVVVVVy.....',
  '.....LVVVVVVVVVVvVy.....',
  '.....YLLLLLLLLLLLYy.....',
  '..CCCCCCCCCCCCCCCCCCCC..',
  '....cccccccccccccccc....',
  '........................',
]);

/** 다온이 한 입 먹은 조각 */
const LEMON_CAKE_BITTEN = outlined('lemon-cake-bitten', [
  '........................',
  '..........vvvv..........',
  '.........vVCCVv.........',
  '......CCCvCVVCv.........',
  '.....CCCCvVCCv..........',
  '.....CCVCCvvv...........',
  '.....LVVVVVVy...........',
  '.....LVVVVVVVy..........',
  '.....LVVvVVVVVyy........',
  '.....LVVVVVVVVVVyy......',
  '.....YLLLLLLLLLLLYy.....',
  '..CCCCCCCCCCCCCCCCCCCC..',
  '....cccccccccccccccc....',
  '........................',
]);

const TABLE = { width: 88, height: 36, topHeight: 7 } as const;
const LACE = ['CCCCCCC', 'CCcCcCC', '.CCCCC.', '...C...'];

/** 창가 탁자. 바닥까지 내려오는 식탁보가 뒤에 앉은 사람의 다리를 가린다 */
function drawTable(): string[] {
  const { width, height, topHeight } = TABLE;
  const canvas = new PixelCanvas(width, height);
  const clothTop = 1 + topHeight;
  const inside = width - 2;
  canvas
    .rect(3, clothTop, width - 6, height - clothTop - 1, 'P')
    .roundRect(1, 1, inside, topHeight, 'C', 2);
  for (let x = 9; x < width - 6; x += 14) {
    canvas.rect(x, clothTop + 5, 1, height - clothTop - 6, 'p');
  }
  canvas.rect(width - 6, clothTop, 3, height - clothTop - 1, 'p');
  for (let x = 2; x + 7 <= width - 1; x += 7) canvas.stamp(LACE, x, clothTop);
  canvas.rect(3, height - 4, width - 6, 1, 'C').rect(3, height - 2, width - 6, 1, 'C');
  return canvas.toRows();
}

export const STAGE_PROPS: readonly SpriteSource[] = [
  LEMON_CAKE_LOAF,
  LEMON_CAKE_SLICE,
  LEMON_CAKE_BITTEN,
  outlined('stage-table', drawTable()),
];
