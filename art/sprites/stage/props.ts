import { tone } from '../../ramps.ts';
import { outlined, recolor, type SpriteSource } from '../../sprite.ts';
import { drawLaceTable } from './windowSeat.ts';

// 이야기 장면에 놓이는 물건. 사람처럼 배경 앞에 나와 있어서 테두리를 두른다

const CAKE_COLORS = {
  // 설탕옷과 접시
  C: tone('cream', 4),
  c: tone('cream', 2),
  // 레몬과 노란 속살
  V: tone('gold', 3),
  v: tone('gold', 2),
  // 구운 겉면
  L: tone('caramel', 3),
  Y: tone('caramel', 2),
  y: tone('caramel', 1),
} as const;
const lemonCake = (name: string, rows: readonly string[]): SpriteSource =>
  outlined(`lemon-cake-${name}`, recolor(rows, CAKE_COLORS));

/** 새미가 사 온 레몬 파운드 케이크. 위에 흰 설탕옷과 레몬, 오른쪽은 자른 면이다 */
const LEMON_CAKE_LOAF = lemonCake('loaf', [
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
const LEMON_CAKE_SLICE = lemonCake('slice', [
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
const LEMON_CAKE_BITTEN = lemonCake('bitten', [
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

/** 1판의 창가 탁자 */
const TABLE_WIDTH = 88;

export const STAGE_PROPS: readonly SpriteSource[] = [
  LEMON_CAKE_LOAF,
  LEMON_CAKE_SLICE,
  LEMON_CAKE_BITTEN,
  drawLaceTable('stage-table', TABLE_WIDTH),
];
