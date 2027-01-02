import { centeredOn } from './centered.ts';
import { shadeOf } from './hair.ts';
import type { Mask, Point } from './mask.ts';
import type { Layer } from './mini.ts';
import type { Material, Tone } from './ramps.ts';

// 작은 사람의 몸 틀. 관절 자리와 팔다리 길이를 체형마다 한 번만 정하고, 옷은 그 위에 입힌다.
// 사람마다 팔다리를 따로 그리면 길이가 어긋나고, 걸을 때 팔이 늘어났다 줄었다 한다.

/** 몸의 치수. x는 모두 가운데에서 잰 거리고, 팔다리 길이는 자세가 바뀌어도 그대로다 */
export interface Build {
  /** 도화지의 가운데 */
  readonly centerX: number;
  /** 뒤쪽(오른쪽) 어깨. 앞쪽 어깨는 좌우를 뒤집은 자리다 */
  readonly shoulder: Point;
  readonly arm: { readonly upper: number; readonly fore: number; readonly radius: number };
  /** 목이 몸통에 닿는 높이 */
  readonly neckY: number;
  /** 허리와 엉덩이의 높이와 너비의 반 */
  readonly waist: Point;
  readonly hip: Point;
  readonly leg: {
    readonly radius: number;
    /** 다리가 시작하는 자리 */
    readonly hipX: number;
    readonly shoe: { readonly width: number; readonly height: number };
  };
}

/** 이웃과 행인 */
export const FOLK_BUILD: Build = {
  centerX: 16,
  shoulder: [5, 28.2],
  arm: { upper: 3.8, fore: 3.8, radius: 1.9 },
  neckY: 24.4,
  waist: [5, 32],
  hip: [5.4, 35],
  leg: { radius: 2.1, hipX: 2.3, shoe: { width: 6, height: 3 } },
};
/** 키가 크고 품이 넓은 사람 */
export const BIG_BUILD: Build = {
  ...FOLK_BUILD,
  shoulder: [7.4, 28.4],
  arm: { upper: 4.8, fore: 4.6, radius: 2.5 },
  waist: [8, 33.6],
  hip: [7.6, 37],
  leg: { radius: 2.8, hipX: 3.4, shoe: { width: 7, height: 3 } },
};
/** 어깨가 넓은 민구 */
export const MINGU_BUILD: Build = {
  centerX: 24,
  shoulder: [8, 33.4],
  arm: { upper: 5.4, fore: 5.2, radius: 2.6 },
  neckY: 29,
  waist: [7.8, 40],
  hip: [7.6, 44.6],
  leg: { radius: 2.9, hipX: 3.4, shoe: { width: 8, height: 4 } },
};
/** 가냘픈 새미 */
export const SAEMI_BUILD: Build = {
  centerX: 20,
  shoulder: [4.6, 29.4],
  arm: { upper: 4.2, fore: 4, radius: 1.9 },
  neckY: 25.4,
  waist: [4.4, 33.6],
  hip: [5.4, 37],
  leg: { radius: 2, hipX: 2.3, shoe: { width: 6, height: 3 } },
};

/** 목에서 엉덩이까지의 몸통. 허리가 살짝 들어간다 */
export function torsoOf({ centerX, shoulder, neckY, waist, hip }: Build): Mask {
  const [shoulderX, shoulderY] = shoulder;
  const [hipX, hipY] = hip;
  return centeredOn(centerX).symmetric(
    [shoulderX * 0.6, neckY],
    [shoulderX + 1, shoulderY - 1],
    [shoulderX + 1, shoulderY + 1.4],
    waist,
    [hipX, hipY - 0.6],
    [hipX - 1.4, hipY + 0.4],
  );
}

/** 몸통에 딱 맞는 윗옷 */
export const topOn =
  (build: Build, material: Material, base: Tone = 3): Layer =>
  (p) => {
    const body = torsoOf(build);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 2) });
  };

const radiansOf = (degrees: number): number => (degrees * Math.PI) / 180;
/** 곧게 내린 팔을 몇 도 들었는지. 앞(오른쪽)이 +다. bend는 팔꿈치에서 앞으로 더 굽힌 각도 */
export interface ArmAngle {
  readonly lift: number;
  readonly bend: number;
}
/** 팔꿈치와 손이 놓이는 자리 */
export function reachOf(
  shoulder: Point,
  { upper, fore }: Build['arm'],
  { lift, bend }: ArmAngle,
): { readonly elbow: Point; readonly hand: Point } {
  const [x, y] = shoulder;
  const upperAngle = radiansOf(lift);
  const foreAngle = radiansOf(lift + bend);
  const elbow: Point = [x + Math.sin(upperAngle) * upper, y + Math.cos(upperAngle) * upper];
  return {
    elbow,
    hand: [elbow[0] + Math.sin(foreAngle) * fore, elbow[1] + Math.cos(foreAngle) * fore],
  };
}
