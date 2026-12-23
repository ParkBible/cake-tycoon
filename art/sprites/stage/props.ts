import { box } from '../../mask.ts';
import { Painter } from '../../painter.ts';
import { tone } from '../../ramps.ts';
import { outlined, recolor, type SpriteSource } from '../../sprite.ts';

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

const TABLE_LACE = ['ccccccc', 'cocococ', '.ccccc.', '..dcd..'];
const TABLE = { width: 88, height: 36, topHeight: 8 } as const;

/** 창가 탁자. 바닥까지 내려오는 식탁보가 뒤에 앉은 사람의 다리를 가린다 */
function drawTable(): SpriteSource {
  const { width, height, topHeight } = TABLE;
  const p = new Painter(width, height);
  const cloth = box(3, topHeight - 1, width - 6, height - topHeight + 1);
  p.cel(cloth, 'rose', { line: 0 });
  // 천이 접힌 자리. 위에서 아래로 갈수록 벌어진다
  for (let x = 10; x < width - 6; x += 11) {
    p.stroke(tone('rose', 2), [x, topHeight + 4], [x - 1, height - 4])
      .stroke(tone('rose', 2), [x + 1, topHeight + 8], [x + 1, height - 4])
      .stroke(tone('rose', 4), [x + 4, topHeight + 5], [x + 4, height - 4]);
  }
  p.tint(box(width - 13, topHeight, 9, height - topHeight - 1), -1);
  for (let x = 4; x < width - 4; x += 4) {
    p.rect(x, height - 4, 3, 2, tone('cream', 4)).set(x + 3, height - 4, tone('cream', 4));
  }
  p.rect(4, height - 5, width - 8, 1, tone('cream', 4));

  // 둥근 상판에 덮은 흰 레이스
  p.cel(box(0, 0, width, topHeight, 4), 'cream', {
    base: 4,
    line: 1,
    shade: box(0, topHeight - 3, width, 2),
  });
  for (let x = 2; x + 7 <= width - 1; x += 7) {
    p.stamp(TABLE_LACE, x, topHeight - 1, {
      c: tone('cream', 4),
      d: tone('cream', 2),
      o: tone('rose', 2),
    });
  }
  return p.toSprite('stage-table');
}

export const STAGE_PROPS: readonly SpriteSource[] = [
  LEMON_CAKE_LOAF,
  LEMON_CAKE_SLICE,
  LEMON_CAKE_BITTEN,
  drawTable(),
];
