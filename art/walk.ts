import type { AlleyPose } from '../src/data/alley/cast.ts';
import { centeredOn } from './centered.ts';
import { shadeOf } from './hair.ts';
import { box, type Point, type StrandPoint } from './mask.ts';
import { movedBy, type Layer, type MiniCanvas } from './mini.ts';
import type { Painter } from './painter.ts';
import { tone, type Material } from './ramps.ts';

// 골목을 걷는 사람의 조각. 몸을 오른쪽으로 조금 틀어서, 왼쪽 팔다리가 앞에 있고 오른쪽 팔다리는 몸 뒤로 간다.
// 왼쪽으로 걸을 때는 그림을 뒤집는다.

/** 눈, 코, 입, 앞섶이 가운데에서 오른쪽으로 옮겨 가는 거리. 이만큼만 옮겨도 옆을 보는 것처럼 보인다 */
export const TURN = 2;

/** 발이 놓인 자리. x는 가운데에서 잰 거리, lift는 땅에서 뗀 높이 */
export interface Foot {
  readonly x: number;
  readonly lift: number;
}

interface Step {
  readonly near: Foot;
  readonly far: Foot;
  /** 두 발이 모일 때 몸이 올라가는 높이 */
  readonly rise: number;
  /** 앞쪽 팔이 나간 거리의 비율. 앞이면 1, 뒤면 -1. 다리와 엇갈린다 */
  readonly swing: number;
}

const STEPS: Readonly<Record<AlleyPose, Step>> = {
  stand: { near: { x: -3, lift: 0 }, far: { x: 3, lift: 0 }, rise: 0, swing: 0 },
  'walk-1': { near: { x: 5, lift: 0 }, far: { x: -5, lift: 1 }, rise: 0, swing: -1 },
  'walk-2': { near: { x: 0, lift: 0 }, far: { x: -1, lift: 3 }, rise: 1, swing: 0 },
  'walk-3': { near: { x: -5, lift: 1 }, far: { x: 5, lift: 0 }, rise: 0, swing: 1 },
};

/** 앞쪽 발과 뒤쪽 발 */
export type Footing = Pick<Step, 'near' | 'far'>;

export interface Legs {
  readonly hipY: number;
  readonly radius: number;
  readonly leg: Material;
  readonly shoe: Material;
}

/** 두 발을 딛고 선 다리 */
export const standingLegs = (
  { centerX, groundY }: MiniCanvas,
  { near, far }: Footing,
  { hipY, radius, leg, shoe }: Legs,
): Layer => {
  const { strand } = centeredOn(centerX);
  const drawLeg = (p: Painter, foot: Foot, hipX: number, isNear: boolean): void => {
    const soleY = groundY - foot.lift;
    const base = isNear ? 3 : 2;
    p.cel(strand([hipX, hipY, radius], [foot.x, soleY - 3, radius]), leg, { base, line: 1 });
    const left = centerX + foot.x - 3;
    p.cel(box(left, soleY - 4, 8, 4, 1.5), shoe, { base: 2, line: isNear ? 1 : 0 });
    if (isNear) p.set(left + 5, soleY - 3, tone(shoe, 4));
  };
  return (p) => {
    drawLeg(p, far, 2, false);
    drawLeg(p, near, -2, true);
  };
};

export const walkingLegs = (canvas: MiniCanvas, pose: AlleyPose, legs: Legs): Layer =>
  standingLegs(canvas, STEPS[pose], legs);

export interface Arm {
  readonly shoulder: Point;
  /** 손의 자리. 걸을 때는 팔을 늘어뜨린 자리 */
  readonly hand: Point;
  readonly radius: number;
  readonly sleeve: Material;
  /** 소매가 덮는 만큼. 1이면 손목까지다 */
  readonly sleeveLength: number;
  /** 손목에 감은 것 */
  readonly wrist?: Material;
  /** 굽힌 팔꿈치. 없으면 곧게 뻗는다 */
  readonly elbow?: Point;
}

type ArmSide = 'near' | 'far';

/** 어깨에서 손까지. 앞쪽 팔이 뒤쪽 팔보다 밝다 */
export const drawnArm = (
  { centerX }: MiniCanvas,
  side: ArmSide,
  { shoulder, hand, radius, sleeve, sleeveLength, wrist, elbow }: Arm,
): Layer => {
  const { strand } = centeredOn(centerX);
  const isNear = side === 'near';
  const at = (from: Point, to: Point, t: number): StrandPoint => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    radius,
  ];
  return (p) => {
    // 굽힌 팔은 팔꿈치까지 옷으로 덮고, 그 앞만 곧은 팔처럼 그린다
    const from = elbow ?? shoulder;
    if (elbow) p.cel(strand(at(shoulder, elbow, 0), at(shoulder, elbow, 1)), sleeve, { base: 2 });
    p.cel(strand(at(from, hand, 0.4), at(from, hand, 1)), 'skin', {
      base: isNear ? 3 : 2,
      line: 1,
    });
    if (wrist) {
      const band = strand(at(from, hand, 0.7), at(from, hand, 0.78));
      p.cel(band, wrist, { base: isNear ? 4 : 3, line: 1 });
    }
    const cloth = strand(at(from, hand, 0), at(from, hand, sleeveLength));
    p.cel(cloth, sleeve, { base: isNear ? 3 : 2, line: 1, shade: shadeOf(cloth, 1) });
  };
};

const SWING_X = 4;

/** 앞쪽 팔이 pose에 맞춰 흔들린다. 뒤쪽 팔은 반대로 흔들리며 몸에 거의 가린다 */
export const walkingArm = (canvas: MiniCanvas, pose: AlleyPose, side: ArmSide, arm: Arm): Layer => {
  const swing = STEPS[pose].swing * (side === 'near' ? 1 : -1);
  const [handX, handY] = arm.hand;
  const hand: Point = [handX + swing * SWING_X, handY - Math.abs(swing)];
  return drawnArm(canvas, side, { ...arm, hand });
};

/** 오른쪽 어깨와 손의 자리를 왼쪽으로 뒤집는다 */
export const mirroredX = ([x, y]: Point): Point => [-x, y];

/** 두 발이 모이는 순간에는 다리를 뺀 몸이 살짝 올라간다 */
export const risen = (pose: AlleyPose, ...layers: readonly Layer[]): Layer =>
  movedBy(0, -STEPS[pose].rise, ...layers);
