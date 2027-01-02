import { centeredOn } from './centered.ts';
import { elbowTo, legTopOf, reachOf, type ArmAngle, type Build } from './figure.ts';
import { box, type Point } from './mask.ts';
import type { Layer, MiniCanvas } from './mini.ts';
import { tone, type Material } from './ramps.ts';
import { drawnArm, mirroredX, type ArmClothes } from './walk.ts';

// 앞을 보고 선 사람의 팔다리. 걷는 사람과 같은 몸 틀을 쓰고, 좌우가 마주 본다.
// 팔 자세는 손 자리만 정한다. 팔꿈치는 팔 길이에 맞춰 저절로 굽는다.

/** 오른쪽 손을 둘 자리. 왼쪽 팔에는 뒤집어 쓴다 */
export interface Reach {
  readonly hand: Point;
  /** 팔꿈치가 굽는 쪽. 적지 않으면 바깥쪽 아래다 */
  readonly toward?: Point;
}

/** 몸에서 살짝 벌려 내린 팔 */
const HANGING: ArmAngle = { lift: 12, bend: -8 };
export const hanging = ({ shoulder, arm }: Build): Reach => ({
  hand: reachOf(shoulder, arm, HANGING).hand,
});

export type Side = -1 | 1;

export function frontArm(
  canvas: MiniCanvas,
  build: Build,
  side: Side,
  { hand, toward = [1, 1] }: Reach,
  clothes: ArmClothes,
): Layer {
  const elbow = elbowTo(build.shoulder, build.arm, hand, toward);
  // 늘어난 팔은 금방 눈에 띈다. 자세를 고칠 때 바로 알 수 있게 그리지 않고 멈춘다
  if (!elbow) throw new Error(`손이 닿지 않는 자리다: ${hand.join(', ')}`);
  const placed = (point: Point): Point => (side < 0 ? mirroredX(point) : point);
  // 앞에서 보면 두 팔 모두 몸 앞에 있어서 밝은 쪽으로 칠한다
  return drawnArm(canvas, 'near', {
    ...clothes,
    radius: build.arm.radius,
    shoulder: placed(build.shoulder),
    elbow: placed(elbow),
    hand: placed(hand),
  });
}

export const frontArms = (
  canvas: MiniCanvas,
  build: Build,
  reach: Reach,
  clothes: ArmClothes,
): readonly Layer[] => [
  frontArm(canvas, build, -1, reach, clothes),
  frontArm(canvas, build, 1, reach, clothes),
];

/** 가운데에서 신발 안쪽까지 */
const SHOE_GAP = 1;

/** 나란히 딛고 선 두 다리. 신발은 앞에서 보니 옆에서 볼 때보다 한 칸 좁다 */
export const frontLegs =
  (
    { centerX, groundY }: MiniCanvas,
    build: Build,
    { leg, shoe }: { readonly leg: Material; readonly shoe: Material },
  ): Layer =>
  (p) => {
    const { radius, hipX, shoe: shoeSize } = build.leg;
    const { strand, pair } = centeredOn(centerX);
    const width = shoeSize.width - 1;
    const ankleY = groundY - shoeSize.height;
    const footX = SHOE_GAP + width / 2;
    for (const mask of pair(strand([hipX, legTopOf(build), radius], [footX, ankleY, radius]))) {
      p.cel(mask, leg, { line: 1 });
    }
    for (const mask of pair(box(centerX + SHOE_GAP, ankleY, width, shoeSize.height, 1))) {
      p.cel(mask, shoe, { base: 2, line: 1 });
    }
    for (const x of [-SHOE_GAP - width + 1, SHOE_GAP + 1]) {
      p.set(centerX + x, ankleY + 1, tone(shoe, 4));
    }
  };
