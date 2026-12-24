import { ROOMS, SHOP_SIGN } from '../../../src/data/alley/rooms.ts';
import { box, ellipse, polygon } from '../../mask.ts';
import { SMALL_CROWN, SMALL_HEART } from '../../motifs.ts';
import { Painter } from '../../painter.ts';
import { tone } from '../../ramps.ts';
import { SCENE_COLORS, castShadow, raised, sunken } from '../../scenery.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';
import { STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH } from './size.ts';

// 아침에 들어간 가게 안에서 사람 앞에 놓이는 것. 새미가 뒤에 서는 조리대와 문 옆의 입간판.
// 뒤의 벽과 창은 이야기 장면의 그림(shopInside.ts)을 그대로 쓴다

const WORKTOP = {
  centerX: ROOMS.shop.guests.saemi.x,
  top: 87,
  bottom: 114,
  halfWidth: 34,
} as const;

/** 거품기를 꽂아 둔 민트색 볼 */
const BOWL = [
  '.......s....',
  '......sSs...',
  '.....s.s.s..',
  '..ccccsccc..',
  '.cwwwwccwwc.',
  'mmmmmmmmmmmm',
  '.MmmmmmmmmM.',
  '.gggggggggg.',
  '..MmmmmmmM..',
  '...MMMMMM...',
];
const LEMON = ['..ggg..', '.gyyyg.', 'gyyyyyb', '.gyygb.', '..bbb..'];
const STRAWBERRY = ['.ll.l.', '.rllr.', 'rrrrrR', 'rwrrwR', '.rrrR.', '..RR..'];

/** 딸기와 레몬을 담은 바구니 */
function drawBasket(p: Painter, left: number, top: number): void {
  p.stamp(LEMON, left + 1, top - 5, SCENE_COLORS)
    .stamp(LEMON, left + 9, top - 4, SCENE_COLORS)
    .stamp(STRAWBERRY, left + 6, top - 7, SCENE_COLORS)
    .stamp(STRAWBERRY, left + 14, top - 6, SCENE_COLORS);
  p.cel(
    polygon([left, top], [left + 22, top], [left + 19, top + 8], [left + 3, top + 8]),
    'caramel',
    {
      base: 3,
      line: 1,
    },
  );
  for (let x = left + 3; x < left + 20; x += 4) p.rect(x, top + 2, 2, 2, tone('caramel', 2));
  for (let x = left + 5; x < left + 18; x += 4) p.rect(x, top + 5, 2, 2, tone('caramel', 2));
}

function drawCounter(p: Painter): void {
  const { centerX, top, bottom, halfWidth } = WORKTOP;
  const left = centerX - halfWidth;
  const width = halfWidth * 2;
  p.fill(ellipse(centerX, bottom, halfWidth - 1, 3), tone('rose', 2));
  raised(p, { left: left + 3, top: top + 4, width: width - 6, height: bottom - top - 4 }, 'rose');
  for (const dx of [6, 25, 44]) {
    sunken(p, { left: left + dx, top: top + 9, width: 17, height: 14 }, 'rose', 4);
    p.stamp(SMALL_HEART, left + dx + 6, top + 13, SCENE_COLORS);
  }
  p.rect(left + 3, bottom - 2, width - 6, 2, tone('gold', 2));
  raised(p, { left, top, width, height: 5 }, 'cream', 4);
  p.rect(left, top + 4, width, 1, tone('gold', 2));
  castShadow(p, { left: left + 3, top: top + 5, width: width - 6, height: 2 });
  p.stamp(BOWL, left + 4, top - 8, {
    s: tone('silver', 2),
    S: tone('silver', 3),
    c: tone('cream', 3),
    w: tone('cream', 4),
    m: tone('sage', 3),
    M: tone('sage', 2),
    g: tone('gold', 2),
  });
  drawBasket(p, left + width - 27, top - 6);
}

/** 문을 열 때 밖에 내놓는 입간판. 케이크와 왕관이 그려져 있다 */
function drawSignboard(p: Painter): void {
  const { x } = SHOP_SIGN;
  const top = 80;
  p.fill(ellipse(x, 113, 10, 2), tone('rose', 2));
  p.stroke(tone('caramel', 1), [x - 6, top + 26], [x - 8, 112]);
  p.stroke(tone('caramel', 1), [x + 5, top + 26], [x + 7, 112]);
  p.cel(box(x - 9, top, 18, 28, 2), 'caramel', { base: 3, line: 1 });
  p.cel(box(x - 7, top + 2, 14, 24, 1), 'berry', { base: 1, line: 0 });
  p.stamp(
    ['...r...', '..www..', '.wwwww.', '.ppppp.', '.yyyyy.', '.ppppp.', 'ccccccc'],
    x - 4,
    top + 7,
    {
      ...SCENE_COLORS,
      w: tone('cream', 4),
    },
  );
  p.rect(x - 5, top + 18, 10, 1, tone('cream', 4)).rect(x - 3, top + 21, 6, 1, tone('cream', 4));
  p.stamp(SMALL_CROWN, x - 8, top - 6, SCENE_COLORS);
}

export function drawShopFurniture(): SpriteSource {
  const p = new Painter(STAGE_WIDTH, STAGE_BOTTOM - STAGE_TOP, TRANSPARENT, STAGE_TOP);
  drawCounter(p);
  drawSignboard(p);
  return p.toSprite('stage-shop-furniture');
}
