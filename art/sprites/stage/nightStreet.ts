import { box, ellipse, polygon, union, without } from '../../mask.ts';
import type { Painter } from '../../painter.ts';
import { stepped, tone, type Material } from '../../ramps.ts';
import { scatter } from '../../scenery.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';
import { drawShopStreet } from './shopFront.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 문을 닫은 뒤의 가게 앞. 가게만 아직 환하고, 그 옆 어두운 데에 까만 차가 서 있다.
// 낮의 거리를 그대로 그린 다음 밤 색으로 바꾼다

const EVERYWHERE = box(0, STAGE_TOP, STAGE_WIDTH, STAGE_BOTTOM - STAGE_TOP);

/** 달빛 아래에서 바뀌는 소재. 여기 없는 것은 제 색에서 어두워지기만 한다 */
const MOONLIT: readonly (readonly [day: Material, night: Material])[] = [
  ['stone', 'night'],
  ['haze', 'navy'],
];
const PATH_TOP = FLOOR_TOP + 8;
/** 문 앞 계단보다 앞쪽의 길. 크림색 그대로 두면 대낮처럼 환하다 */
const PATH = box(0, PATH_TOP, STAGE_WIDTH, STAGE_BOTTOM - PATH_TOP);
const MOONLIT_PATH: typeof MOONLIT = [
  ['cream', 'lilac'],
  ['rose', 'berry'],
];
/** 가게 창과 문에서 새어 나온 불빛이 닿는 곳. 네모 셋은 shopBuilding.ts의 진열창 둘과 문에 맞춘다 */
const SHOP_LIGHT = union(
  box(88, 49, 44, 32),
  box(188, 49, 44, 32),
  box(140, 48, 40, 36),
  ellipse(160, 94, 58, 13),
);

const MOON = { x: 268, y: -18, radius: 13 } as const;
const STAR_COUNT = 46;

function drawNightSky(p: Painter): void {
  // 지붕에 가까울수록 조금 밝다
  p.fill(ellipse(160, 60, 210, 70), tone('navy', 1));
  for (let index = 0; index < STAR_COUNT; index++) {
    const x = Math.floor(scatter(index, 1) * STAGE_WIDTH);
    const y = STAGE_TOP + Math.floor(scatter(index, 2) * (50 - STAGE_TOP));
    const isBright = scatter(index, 3) > 0.8;
    p.set(x, y, tone('cream', isBright ? 4 : 2));
    if (!isBright) continue;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      p.set(x + dx, y + dy, tone('navy', 3));
    }
  }
  const { x, y, radius } = MOON;
  p.fill(ellipse(x, y, radius + 4), tone('navy', 1));
  p.fill(without(ellipse(x, y, radius), ellipse(x + 6, y - 4, radius - 1)), tone('gold', 4));
}

/** 하늘은 이미 밤이라 거리만 밤 색으로 바꾼다. 불빛이 닿는 데는 제 색으로 남긴다 */
function nightfall(p: Painter, street: Painter): void {
  for (const [day, night] of MOONLIT) street.repaint(EVERYWHERE, day, night);
  for (const [day, night] of MOONLIT_PATH) {
    street.repaint(without(PATH, SHOP_LIGHT), day, night);
  }
  for (let y = STAGE_TOP; y < STAGE_BOTTOM; y++) {
    for (let x = 0; x < STAGE_WIDTH; x++) {
      if (!SHOP_LIGHT.has(x, y)) street.set(x, y, stepped(street.get(x, y), -1));
    }
  }
  p.draw(street, 0, 0);
}

const CAR = { left: 214, bottom: 110 } as const;
/** 방긋 케이크의 까만 차. 가게 쪽을 보고 서 있다 */
function drawCar(p: Painter): void {
  const { left, bottom } = CAR;
  p.tint(ellipse(left + 48, bottom, 54, 4), -1);
  const cabin = polygon(
    [left + 27, bottom - 21],
    [left + 38, bottom - 34],
    [left + 68, bottom - 34],
    [left + 82, bottom - 21],
  );
  p.cel(cabin, 'night', { base: 1, line: 0 });
  const glass = union(
    polygon(
      [left + 32, bottom - 21],
      [left + 40, bottom - 31],
      [left + 52, bottom - 31],
      [left + 52, bottom - 21],
    ),
    polygon(
      [left + 55, bottom - 21],
      [left + 55, bottom - 31],
      [left + 66, bottom - 31],
      [left + 76, bottom - 21],
    ),
  );
  p.fill(glass, tone('navy', 1));
  p.stroke(tone('navy', 3), [left + 38, bottom - 23], [left + 44, bottom - 30]);
  p.stroke(tone('navy', 3), [left + 60, bottom - 23], [left + 65, bottom - 29]);
  const body = polygon(
    [left, bottom - 9],
    [left + 3, bottom - 18],
    [left + 26, bottom - 22],
    [left + 84, bottom - 22],
    [left + 95, bottom - 18],
    [left + 97, bottom - 7],
    [left + 95, bottom - 4],
    [left + 1, bottom - 4],
  );
  p.cel(body, 'night', { base: 1, line: 0, shade: box(left, bottom - 10, 100, 8) });
  // 달빛이 미끄러지는 지붕과 옆구리
  p.stroke(tone('night', 4), [left + 40, bottom - 33], [left + 66, bottom - 33]);
  p.stroke(tone('night', 3), [left + 28, bottom - 20], [left + 84, bottom - 20]);
  p.rect(left + 54, bottom - 20, 1, 15, tone('night', 0));
  p.rect(left + 47, bottom - 16, 5, 1, tone('silver', 2));
  p.rect(left + 70, bottom - 16, 5, 1, tone('silver', 2));
  // 앞등과 뒷등
  p.rect(left + 1, bottom - 15, 4, 4, tone('gold', 4)).rect(
    left + 5,
    bottom - 15,
    1,
    4,
    tone('gold', 1),
  );
  p.rect(left + 93, bottom - 15, 3, 4, tone('red', 1));
  for (const x of [left + 18, left + 78]) {
    p.cel(ellipse(x, bottom - 5, 8), 'night', { base: 0, line: 0 });
    p.cel(ellipse(x, bottom - 5, 4.4), 'silver', { base: 2, line: 1 });
  }
}

export function drawNightStreet(): SpriteSource {
  const p = createStagePainter(tone('navy', 0));
  drawNightSky(p);
  const street = createStagePainter(TRANSPARENT);
  drawShopStreet(street);
  nightfall(p, street);
  drawCar(p);
  return p.toSprite('stage-night-street');
}
