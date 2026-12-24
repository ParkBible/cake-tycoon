import { ellipse, union } from '../../mask.ts';
import type { Painter } from '../../painter.ts';
import { tone } from '../../ramps.ts';
import { SCENE_COLORS, castShadow, drawCloud, drawFoliage } from '../../scenery.ts';
import type { SpriteSource } from '../../sprite.ts';
import { drawShopBuilding, drawShopPath } from './shopBuilding.ts';
import { STAGE_WIDTH, createStagePainter } from './size.ts';
import {
  drawBench,
  drawHouse,
  drawStreetFloor,
  drawStreetLamp,
  drawTopiary,
  type House,
} from './street.ts';

// 새로 문을 연 가게 앞. 차분한 골목 집들 사이에 분홍 성 하나가 서 있다.
// 눈길이 가게로 가게 둘레의 집은 흐린 색 두세 단계로만 그린다

// ── 하늘과 이웃집 ──

const CLOUDS = [
  [78, -72, 13],
  [150, -52, 10],
  [222, -78, 14],
  [30, -44, 11],
  [262, -36, 9],
  [6, 14, 9],
  [120, -14, 8],
  [286, 6, 8],
] as const;

/** 문 여는 날 날려 보낸 하트 풍선. 세로 화면에서만 보인다 */
const BALLOONS = [
  { x: 92, y: -24, material: 'red' },
  { x: 108, y: -46, material: 'rose' },
  { x: 124, y: -30, material: 'gold' },
  { x: 206, y: -34, material: 'rose' },
  { x: 222, y: -56, material: 'red' },
] as const;
const BALLOON = ['.33.33.', '3433332', '3333332', '3333322', '.33322.', '..322..', '...2...'];

function drawBalloons(p: Painter): void {
  for (const { x, y, material } of BALLOONS) {
    p.stroke(tone('cream', 4), [x + 3, y + 7], [x + 3, y + 10], [x + 4, y + 13], [x + 3, y + 16]);
    p.stamp(BALLOON, x, y, {
      2: tone(material, 1),
      3: tone(material, 2),
      4: tone(material, 4),
    });
  }
}

/** 화면 끝에 걸친 집은 도화지 밖까지 이어진다 */
const HOUSES: readonly House[] = [
  { left: -14, width: 44, eaves: 36, roofHeight: 20, wall: 'stone' },
  { left: 26, width: 34, eaves: 46, roofHeight: 16, wall: 'haze' },
  { left: 262, width: 36, eaves: 40, roofHeight: 18, wall: 'haze' },
  { left: 296, width: 44, eaves: 32, roofHeight: 20, wall: 'stone' },
];

// ── 골목의 소품 ──

/** 분필로 오늘의 케이크를 그려 둔 입간판 */
const STANDING_SIGN = [
  '....................',
  '..kkkkkkkkkkkkkkkk..',
  '..khhhhhhhhhhhhhhK..',
  '..khffffffffffffhK..',
  '..khfffffpffffffhK..',
  '..khffffcccfffffhK..',
  '..khfffcccccffffhK..',
  '..khfffggcggffffhK..',
  '..khfffgggggffffhK..',
  '..khffffffffffffhK..',
  '..khffcccfccccffhK..',
  '..khffffffffffffhK..',
  '..khffccccfcccffhK..',
  '..khffffffffffffhK..',
  '..khhhhhhhhhhhhhhK..',
  '..kKKKKKKKKKKKKKKK..',
  '.kk..............KK.',
  '.kk..............KK.',
];

/** 하늘 아래 거리와 가게. 길 오른쪽은 장면마다 다른 것을 놓게 비워 둔다. 밤에는 night-street가 색을 바꿔 쓴다 */
export function drawShopStreet(p: Painter): void {
  for (const house of HOUSES) drawHouse(p, house);
  drawStreetFloor(p, STAGE_WIDTH);
  drawShopPath(p);

  drawFoliage(
    p,
    [
      [52, 70, 9],
      [44, 76, 9],
      [58, 78, 7],
    ],
    'sage',
  );
  drawFoliage(
    p,
    [
      [266, 74, 8],
      [272, 79, 7],
    ],
    'sage',
  );
  drawShopBuilding(p);

  drawStreetLamp(p, 38, 100);
  drawTopiary(p, 130, 93);
  // 문 오른쪽은 사람이 서는 자리라 탑 옆에 둔다
  drawTopiary(p, 256, 96);
}

export function drawShopFront(): SpriteSource {
  const p = createStagePainter(tone('sky', 2));
  p.fill(
    union(ellipse(40, 60, 90, 34), ellipse(170, 60, 90, 44), ellipse(300, 60, 80, 36)),
    tone('sky', 3),
  );
  for (const [left, bottom, size] of CLOUDS) drawCloud(p, left, bottom, size);
  drawBalloons(p);
  drawShopStreet(p);
  drawBench(p, 268, 104);
  drawStreetLamp(p, 312, 106);
  castShadow(p, { left: 104, top: 101, width: 20, height: 2 });
  p.stamp(STANDING_SIGN, 101, 85, SCENE_COLORS);
  return p.toSprite('stage-shop-front');
}
