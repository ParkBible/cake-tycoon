import { box, polygon } from '../../mask.ts';
import type { Painter } from '../../painter.ts';
import { tone, type Material } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawFoliage,
  drawPaving,
  drawRoofTiles,
  raised,
} from '../../scenery.ts';
import { FLOOR_TOP } from './size.ts';

// 가게 앞과 아침 골목이 함께 쓰는 거리의 집과 소품

export interface House {
  readonly left: number;
  readonly width: number;
  readonly eaves: number;
  readonly roofHeight: number;
  readonly wall: Material;
}
/** 뒤로 물러난 이웃집. 눈길을 끌지 않게 흐린 색 두세 단계로만 그린다 */
export function drawHouse(p: Painter, { left, width, eaves, roofHeight, wall }: House): void {
  const center = left + width / 2;
  p.rect(left + width - 12, eaves - roofHeight - 1, 5, 12, tone('haze', 2))
    .rect(left + width - 13, eaves - roofHeight - 3, 7, 2, tone('haze', 1))
    .rect(left, eaves, width, FLOOR_TOP - eaves, tone(wall, 3))
    .rect(left + width - 3, eaves, 3, FLOOR_TOP - eaves, tone(wall, 2));
  const roof = polygon(
    [center - 5, eaves - roofHeight],
    [center + 5, eaves - roofHeight],
    [left + width + 4, eaves],
    [left - 4, eaves],
  );
  const ridge = eaves - roofHeight;
  drawRoofTiles(p, roof, 'haze', (x, y) => (x < center + 2 + (y - ridge) * 0.45 ? 2 : 1));
  p.rect(left - 4, eaves, width + 8, 2, tone('haze', 3));
  castShadow(p, { left, top: eaves + 2, width, height: 2 });
  for (let y = eaves + 8; y + 12 < FLOOR_TOP - 4; y += 18) {
    for (const x of [left + 7, left + width - 16]) {
      p.rect(x - 1, y - 1, 11, 13, tone(wall, 4))
        .rect(x, y, 9, 10, tone('sky', 2))
        .rect(x, y, 9, 2, tone('sky', 1))
        .rect(x + 4, y, 1, 10, tone(wall, 4))
        .rect(x, y + 5, 9, 1, tone(wall, 4))
        .rect(x - 2, y + 12, 13, 1, tone(wall, 2));
    }
  }
}

/** 동그랗게 다듬은 나무 화분 */
export function drawTopiary(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 4, top: bottom - 1, width: 13, height: 2 });
  p.rect(centerX - 1, bottom - 17, 2, 9, tone('choco', 2));
  drawFoliage(p, [[centerX, bottom - 13, 5.4]]);
  drawFoliage(p, [[centerX, bottom - 22, 4.2]]);
  p.stamp(['p.', 'pP'], centerX - 3, bottom - 14, SCENE_COLORS).stamp(
    ['p'],
    centerX + 2,
    bottom - 16,
    SCENE_COLORS,
  );
  p.cel(
    polygon(
      [centerX - 5, bottom - 9],
      [centerX + 5, bottom - 9],
      [centerX + 4, bottom],
      [centerX - 4, bottom],
    ),
    'rose',
    {
      line: 1,
      shade: box(centerX + 1, bottom - 9, 5, 9),
    },
  );
  raised(p, { left: centerX - 6, top: bottom - 10, width: 12, height: 3 }, 'cream');
}

/** 등받이가 있는 나무 벤치 */
export function drawBench(p: Painter, left: number, bottom: number): void {
  const width = 42;
  castShadow(p, { left: left + 1, top: bottom - 2, width: width + 3, height: 3 });
  for (const x of [left + 3, left + width - 6]) {
    p.rect(x, bottom - 20, 3, 20, tone('night', 2)).rect(x, bottom - 20, 1, 20, tone('night', 3));
  }
  for (const y of [bottom - 20, bottom - 15]) {
    raised(p, { left, top: y, width, height: 4 }, 'caramel');
  }
  raised(p, { left: left - 1, top: bottom - 9, width: width + 2, height: 3 }, 'caramel');
  p.rect(left - 1, bottom - 6, width + 2, 2, tone('caramel', 1));
}

export function drawStreetLamp(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 3, top: bottom - 1, width: 11, height: 2 });
  p.rect(centerX - 1, bottom - 60, 3, 58, tone('night', 2))
    .rect(centerX - 1, bottom - 60, 1, 58, tone('night', 3))
    .rect(centerX - 3, bottom - 4, 7, 4, tone('night', 2))
    .rect(centerX - 2, bottom - 30, 5, 2, tone('night', 3));
  const glass = polygon(
    [centerX - 5, bottom - 73],
    [centerX + 6, bottom - 73],
    [centerX + 4, bottom - 61],
    [centerX - 3, bottom - 61],
  );
  p.cel(glass, 'gold', { base: 4, line: 1, shade: box(centerX + 2, bottom - 74, 6, 14) });
  p.rect(centerX - 6, bottom - 75, 13, 2, tone('night', 2))
    .rect(centerX - 4, bottom - 77, 9, 2, tone('night', 3))
    .rect(centerX - 1, bottom - 79, 3, 2, tone('night', 2));
}

/** 줄 사이가 앞으로 올수록 넓어진다 */
export const PAVING_ROWS = [84, 89, 95, 102, 110, 120, 132, 146, 163, 183, 206, 232] as const;

/** 돌을 깐 길바닥 */
export function drawStreetFloor(p: Painter, width: number): void {
  drawPaving(p, { left: 0, right: width, rows: PAVING_ROWS, material: 'stone' });
  p.rect(0, FLOOR_TOP, width, 1, tone('stone', 1));
}
