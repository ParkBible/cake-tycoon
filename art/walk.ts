import type { AlleyPose } from '../src/data/alley/cast.ts';
import { centeredOn } from './centered.ts';
import { reachOf, type ArmAngle, type Build } from './figure.ts';
import { drawLimb } from './limb.ts';
import { box, ellipse, union, type Point, type StrandPoint } from './mask.ts';
import { movedBy, type Layer, type MiniCanvas } from './mini.ts';
import type { Painter } from './painter.ts';
import { tone, type Material, type Tone } from './ramps.ts';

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
  /** 두 팔의 각도. 다리와 엇갈린다 */
  readonly nearArm: ArmAngle;
  readonly farArm: ArmAngle;
}

const HANGING: ArmAngle = { lift: -4, bend: 8 };
/** 앞으로 나간 팔은 팔꿈치가 굽고, 뒤로 간 팔은 거의 펴진다 */
const FORWARD: ArmAngle = { lift: 14, bend: 20 };
const BACKWARD: ArmAngle = { lift: -28, bend: 10 };

const STEPS: Readonly<Record<AlleyPose, Step>> = {
  stand: {
    near: { x: -2.6, lift: 0 },
    far: { x: 2.6, lift: 0 },
    rise: 0,
    nearArm: HANGING,
    farArm: HANGING,
  },
  'walk-1': {
    near: { x: 4, lift: 0 },
    far: { x: -5, lift: 1 },
    rise: 0,
    nearArm: BACKWARD,
    farArm: FORWARD,
  },
  'walk-2': {
    near: { x: 0, lift: 0 },
    far: { x: -2, lift: 2 },
    rise: 1,
    nearArm: HANGING,
    farArm: HANGING,
  },
  'walk-3': {
    near: { x: -5, lift: 1 },
    far: { x: 4, lift: 0 },
    rise: 0,
    nearArm: FORWARD,
    // 더 뒤로 가면 손이 몸에 가려 어깨만 혹처럼 남는다
    farArm: HANGING,
  },
};

/** 앞쪽 발과 뒤쪽 발 */
export type Footing = Pick<Step, 'near' | 'far'>;

export interface Legs {
  readonly hipY: number;
  readonly size: Build['leg'];
  readonly leg: Material;
  readonly shoe: Material;
}

/** 무릎이 앞으로 나온 거리 */
const KNEE = 0.8;

/** 두 발을 딛고 선 다리 */
export const standingLegs = (
  { centerX, groundY }: MiniCanvas,
  { near, far }: Footing,
  { hipY, size: { radius, hipX, shoe: shoeSize }, leg, shoe }: Legs,
): Layer => {
  const { strand } = centeredOn(centerX);
  const drawLeg = (p: Painter, foot: Foot, fromX: number, isNear: boolean): void => {
    const soleY = groundY - foot.lift;
    const ankleY = soleY - shoeSize.height;
    const base = isNear ? 3 : 2;
    const knee: StrandPoint = [(fromX + foot.x) / 2 + KNEE, (hipY + ankleY) / 2, radius];
    p.cel(strand([fromX, hipY, radius], knee, [foot.x, ankleY, radius]), leg, { base, line: 1 });
    // 발꿈치보다 앞코가 길다
    const left = Math.round(centerX + foot.x - shoeSize.width / 2 + 0.5);
    p.cel(box(left, ankleY, shoeSize.width, shoeSize.height, 1), shoe, {
      base: 2,
      line: isNear ? 1 : 0,
    });
    if (isNear) p.set(left + shoeSize.width - 2, ankleY + 1, tone(shoe, 4));
  };
  return (p) => {
    drawLeg(p, far, hipX, false);
    drawLeg(p, near, -hipX, true);
  };
};

export const walkingLegs = (canvas: MiniCanvas, pose: AlleyPose, legs: Legs): Layer =>
  standingLegs(canvas, STEPS[pose], legs);

export interface Arm {
  readonly shoulder: Point;
  /** 손의 자리 */
  readonly hand: Point;
  readonly radius: number;
  readonly sleeve: Material;
  /** 소매의 바탕 밝기. 윗옷과 같아야 팔이 따로 붙인 것처럼 보이지 않는다. 적지 않으면 팔과 같다 */
  readonly sleeveBase?: Tone;
  /** 소매가 덮는 만큼. 0.7을 넘으면 손까지 가린다 */
  readonly sleeveLength: number;
  /** 손목에 감은 것 */
  readonly wrist?: Material;
  /** 굽힌 팔꿈치. 없으면 곧게 뻗는다 */
  readonly elbow?: Point;
}

type ArmSide = 'near' | 'far';

/** 꺾인 길을 따라 from에서 to까지. 길 전체가 0에서 1이다 */
function partOf(path: readonly Point[], from: number, to: number, radius: number): StrandPoint[] {
  const segments = path.slice(1).map((end, index) => {
    const start = path[index] ?? end;
    return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1]) };
  });
  const total = segments.reduce((sum, { length }) => sum + length, 0);
  const at = (t: number): StrandPoint => {
    let left = t * total;
    for (const { start, end, length } of segments) {
      if (left <= length) {
        const along = length === 0 ? 0 : left / length;
        return [
          start[0] + (end[0] - start[0]) * along,
          start[1] + (end[1] - start[1]) * along,
          radius,
        ];
      }
      left -= length;
    }
    const [x, y] = path[path.length - 1] ?? [0, 0];
    return [x, y, radius];
  };
  // 팔꿈치가 사이에 있으면 그 점도 지나야 꺾인 모양이 남는다
  const elbow = (segments[0]?.length ?? 0) / total;
  const hasElbow = segments.length > 1 && from < elbow && elbow < to;
  return [at(from), ...(hasElbow ? [at(elbow)] : []), at(to)];
}

const darker = (a: Tone, b: Tone): Tone => (a < b ? a : b);

/** 어깨에서 손까지. 앞쪽 팔이 뒤쪽 팔보다 밝다 */
export const drawnArm = (
  { centerX }: MiniCanvas,
  side: ArmSide,
  { shoulder, hand, radius, sleeve, sleeveBase, sleeveLength, wrist, elbow }: Arm,
): Layer => {
  const { strand } = centeredOn(centerX);
  const isNear = side === 'near';
  const path = elbow ? [shoulder, elbow, hand] : [shoulder, hand];
  const part = (from: number, to: number) => strand(...partOf(path, from, to, radius));
  return (p) => {
    const base = isNear ? 3 : 2;
    const fist = ellipse(centerX + hand[0], hand[1], radius);
    // 소매 밑은 끝자락만 겹쳐 칠한다. 더 올라가면 접힌 팔꿈치에서 살이 삐져나온다.
    // 손은 흰 치마나 얼굴 앞에서도 보여야 해서 선을 또렷하게 두른다
    const skin = union(part(Math.max(0.3, sleeveLength - 0.1), 0.9), fist);
    p.cel(skin, 'skin', { base, line: 1 });
    if (wrist) p.cel(part(0.66, 0.74), wrist, { base: isNear ? 4 : 3, line: 2 });
    const clothBase = sleeveBase ?? base;
    const shoulderCap = ellipse(centerX + shoulder[0], shoulder[1], radius + 0.8);
    drawLimb(p, part(0, sleeveLength), shoulderCap, {
      material: sleeve,
      base: isNear ? clothBase : darker(clothBase, base),
      shadeWidth: 1,
    });
  };
};

/** 팔에 입은 것. 팔의 자리와 굵기는 몸 틀이 정한다 */
export type ArmClothes = Omit<Arm, 'shoulder' | 'hand' | 'elbow' | 'radius'>;

/** pose에 맞춰 팔꿈치까지 접히며 흔들리는 팔. 길이는 몸 틀이 정한 그대로다 */
export const walkingArm = (
  canvas: MiniCanvas,
  pose: AlleyPose,
  side: ArmSide,
  build: Build,
  clothes: ArmClothes,
): Layer => {
  const { nearArm, farArm } = STEPS[pose];
  const shoulder = side === 'near' ? mirroredX(build.shoulder) : build.shoulder;
  const reach = reachOf(shoulder, build.arm, side === 'near' ? nearArm : farArm);
  return drawnArm(canvas, side, { ...clothes, ...reach, shoulder, radius: build.arm.radius });
};

/** 오른쪽 어깨와 손의 자리를 왼쪽으로 뒤집는다 */
export const mirroredX = ([x, y]: Point): Point => [-x, y];

/** 두 발이 모이는 순간에는 다리를 뺀 몸이 살짝 올라간다 */
export const risen = (pose: AlleyPose, ...layers: readonly Layer[]): Layer =>
  movedBy(0, -STEPS[pose].rise, ...layers);
