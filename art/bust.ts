import { elbowTo } from './figure.ts';
import { shadeOf } from './hair.ts';
import { drawLimb } from './limb.ts';
import { box, ellipse, polygon, union, type Mask, type Point } from './mask.ts';
import type { Layer } from './mini.ts';
import { tone, type Material, type Tone } from './ramps.ts';
import { STANDING, strand, stroke, symmetric } from './standing.ts';

// 대화할 때 뜨는 큰 그림의 몸 틀. 어깨, 허리, 엉덩이와 팔 길이를 체형마다 정하고 옷을 입힌다.
// 팔은 손을 둘 자리만 정하면 팔꿈치가 알아서 굽는다. 그래서 사람마다, 기분마다 자세를 바꿔도 팔 길이가 같다.

const CX = STANDING.centerX;

/** x는 모두 가운데에서 잰 거리 */
export interface Bust {
  readonly shoulder: Point;
  /** 너비의 반과 높이 */
  readonly waist: Point;
  readonly hip: Point;
  readonly arm: { readonly upper: number; readonly fore: number; readonly radius: number };
}

export const FOLK_BUST: Bust = {
  shoulder: [13.6, 58],
  waist: [12, 78],
  hip: [13.4, 94],
  arm: { upper: 17, fore: 15, radius: 4.2 },
};
/** 어깨가 좁은 할머니와 학생 */
export const SLIM_BUST: Bust = {
  shoulder: [11, 57.6],
  waist: [9.6, 76],
  hip: [12.6, 94],
  arm: { upper: 16, fore: 14, radius: 3.5 },
};
export const BIG_BUST: Bust = {
  shoulder: [20, 59.6],
  waist: [21, 80],
  hip: [20, 96],
  arm: { upper: 18, fore: 15, radius: 6 },
};
export const MINGU_BUST: Bust = {
  shoulder: [18.6, 59],
  waist: [15.6, 80],
  hip: [16.6, 96],
  arm: { upper: 18, fore: 16, radius: 5.2 },
};
export const SAEMI_BUST: Bust = {
  shoulder: [9.4, 56.6],
  waist: [8.6, 68],
  hip: [15, 84],
  arm: { upper: 15, fore: 13, radius: 3.4 },
};
/** 키가 작아서 몸이 남들보다 낮은 데서 시작한다 */
export const DAON_BUST: Bust = {
  shoulder: [9.4, 74],
  waist: [8.6, 82],
  hip: [15, 94],
  arm: { upper: 8.6, fore: 7.6, radius: 2.8 },
};

/** 목 밑에서 도화지 아래까지. 허리가 들어간다 */
const bustOf = ({ shoulder: [shoulderX, shoulderY], waist, hip }: Bust): Mask =>
  symmetric(
    [shoulderX * 0.4, shoulderY - 8],
    [shoulderX - 1, shoulderY - 5],
    [shoulderX + 2, shoulderY - 1],
    [shoulderX + 1, shoulderY + (waist[1] - shoulderY) * 0.45],
    waist,
    hip,
    [hip[0], hip[1] + 6],
    [6, hip[1] + 7],
  );

export const wornOn =
  (bust: Bust, material: Material, base: Tone = 3): Layer =>
  (p) => {
    const body = bustOf(bust);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 3) });
  };

export interface Sleeve {
  readonly material: Material;
  readonly base?: Tone;
  /** 팔뚝을 덮는 만큼. 적지 않으면 긴소매다 */
  readonly cover?: number;
  /** 소매 끝의 단 */
  readonly cuff?: Material;
}

/** -1이면 왼쪽, 1이면 오른쪽 */
type Side = -1 | 1;

const between = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
  ax + (bx - ax) * t,
  ay + (by - ay) * t,
];
const limb = (from: Point, until: Point, start: number, end: number): Mask =>
  strand([...from, start], [...until, end]);
/** 팔꿈치는 바깥으로 벌어지되, 손을 올리면 들리지 않고 아래로 처진다 */
const ELBOW_DROP = 1.5;

/** 어깨에서 손까지의 관절. hand의 x는 바깥쪽이 +라서 왼팔과 오른팔에 같은 값을 쓴다 */
export function jointsOf(
  { shoulder, arm }: Bust,
  side: Side,
  hand: Point,
): { readonly shoulder: Point; readonly elbow: Point; readonly hand: Point } {
  const elbow = elbowTo(shoulder, arm, hand, [1, ELBOW_DROP]) ?? between(shoulder, hand, 0.5);
  const onSide = ([x, y]: Point): Point => [x * side, y];
  return { shoulder: onSide(shoulder), elbow: onSide(elbow), hand: onSide(hand) };
}

/** 긴소매가 팔뚝을 덮는 비율. 이보다 길면 손이 안 보인다 */
const LONG_SLEEVE = 0.7;
/** 이보다 좁으면 두 배로 키워도 소맷단으로 안 보인다 */
const CUFF_WIDTH = 2.6;

/** 살짝 쥔 손. 손가락을 나누지 않으면 벙어리장갑처럼 보인다 */
const fist =
  ([x, y]: Point, radius: number): Layer =>
  (p) => {
    const hand = ellipse(CX + x, y, radius, radius * 0.94);
    p.cel(hand, 'skin', { line: 1, shade: shadeOf(hand, 1) });
    for (const dx of [-1, 1]) stroke(p, tone('skin', 2), [x + dx, y], [x + dx, y + radius * 0.5]);
  };

/** 팔이 몸통에서 이어져 나오는 자리 */
const shoulderCap = ({ arm }: Bust, [x, y]: Point): Mask => ellipse(CX + x, y, arm.radius + 2);

/** 소매 없는 팔. wrap은 손목부터 감은 붕대 */
export const bareArm =
  (bust: Bust, side: Side, to: Point, wrap?: Material): Layer =>
  (p) => {
    const { radius } = bust.arm;
    const { shoulder, elbow, hand } = jointsOf(bust, side, to);
    const wrist = between(elbow, hand, 0.8);
    const skin = union(
      limb(shoulder, elbow, radius + 0.6, radius),
      limb(elbow, wrist, radius, radius - 0.9),
    );
    drawLimb(p, skin, shoulderCap(bust, shoulder), { material: 'skin', base: 3, shadeWidth: 2 });
    if (wrap) {
      const band = limb(between(elbow, hand, 0.4), wrist, radius - 0.5, radius - 0.7);
      p.cel(band, wrap, { base: 4, line: 2, shade: shadeOf(band, 1.6) });
    }
    fist(hand, radius * 0.92)(p);
  };

/** 틀의 팔 하나에 소매를 입힌다 */
const armTo =
  (
    bust: Bust,
    side: Side,
    to: Point,
    { material, base = 3, cover = LONG_SLEEVE, cuff }: Sleeve,
  ): Layer =>
  (p) => {
    const { radius } = bust.arm;
    const { shoulder, elbow, hand } = jointsOf(bust, side, to);
    const wrist = between(elbow, hand, 0.8);

    bareArm(bust, side, to)(p);
    const end = between(elbow, wrist, cover);
    const upper = limb(shoulder, elbow, radius + 0.7, radius);
    const cloth = union(upper, limb(elbow, end, radius, radius - 0.3));
    drawLimb(p, cloth, shoulderCap(bust, shoulder), { material, base, shadeWidth: 2 });
    if (cuff) {
      // 팔과 직각인 띠. 둥글게 칠하면 장갑을 낀 것처럼 손을 덮는다
      const length = Math.max(1, Math.hypot(end[0] - elbow[0], end[1] - elbow[1]));
      const [ux, uy] = [(end[0] - elbow[0]) / length, (end[1] - elbow[1]) / length];
      const corner = (along: number, aside: number): Point => [
        CX + end[0] + ux * along - uy * aside,
        end[1] + uy * along + ux * aside,
      ];
      const [near, far, half] = [radius * 0.4, radius * 0.4 + CUFF_WIDTH, radius];
      p.cel(
        polygon(corner(near, -half), corner(far, -half), corner(far, half), corner(near, half)),
        cuff,
        { base: 4, line: 1 },
      );
    }
  };

/** 놀라서 쫙 편 손. 주먹 위에 손가락을 얹는다 */
export const spreadFingers =
  (bust: Bust, side: Side, to: Point): Layer =>
  (p) => {
    const { elbow, hand } = jointsOf(bust, side, to);
    const { radius } = bust.arm;
    const forward = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
    const finger = (angle: number, length: number): Mask => {
      const direction = forward + angle * side;
      const tip: Point = [
        hand[0] + Math.cos(direction) * length,
        hand[1] + Math.sin(direction) * length,
      ];
      return limb(hand, tip, 1.5, 1.2);
    };
    const reach = radius + 3;
    const palm = ellipse(CX + hand[0], hand[1], radius * 0.86);
    p.cel(
      union(
        palm,
        finger(-0.5, reach - 0.6),
        finger(0, reach),
        finger(0.5, reach - 0.6),
        finger(-1.5, reach - 1.4),
      ),
      'skin',
      { line: 1 },
    );
  };

/** 짧은 소매. 팔꿈치 위에서 반듯하게 끝난다. 끝을 둥글리면 어깨에 얹은 패드처럼 보인다 */
export const shortSleeve =
  (bust: Bust, side: Side, to: Point, material: Material): Layer =>
  (p) => {
    const { shoulder, elbow } = jointsOf(bust, side, to);
    const { radius } = bust.arm;
    const hem = between(shoulder, elbow, 0.78);
    const arm = strand([...shoulder, radius + 0.7], [...elbow, radius + 0.7]);
    const [alongX, alongY] = [elbow[0] - shoulder[0], elbow[1] - shoulder[1]];
    const cloth: Mask = {
      bounds: arm.bounds,
      has: (x, y) => arm.has(x, y) && (x - CX - hem[0]) * alongX + (y - hem[1]) * alongY <= 0,
    };
    drawLimb(p, cloth, shoulderCap(bust, shoulder), { material, base: 3, shadeWidth: 1 });
  };

/** 두 손의 자리. 한 자리만 적으면 양쪽이 같다 */
export const arms = (bust: Bust, sleeve: Sleeve, left: Point, right = left): readonly Layer[] => [
  armTo(bust, -1, left, sleeve),
  armTo(bust, 1, right, sleeve),
];

/** 두 손을 번쩍 들고 손바닥을 편다 */
export const startled = (bust: Bust, sleeve: Sleeve): readonly Layer[] => {
  const { up } = handsOf(bust);
  return [...arms(bust, sleeve, up), spreadFingers(bust, -1, up), spreadFingers(bust, 1, up)];
};

/** 자주 쓰는 손의 자리 */
export const handsOf = ({ shoulder: [x, y], waist, arm }: Bust) => {
  const length = arm.upper + arm.fore;
  return {
    /** 옆으로 편하게 내린다 */
    down: [x + length * 0.14, y + length * 0.96],
    /** 허리에 얹는다 */
    hip: [waist[0] + 1, y + length * 0.66],
    /** 놀라서 얼굴 옆으로 벌린다. 더 모으면 머리카락이나 모자와 겹친다 */
    up: [x + length * 0.42, y - length * 0.15],
  } as const satisfies Readonly<Record<string, Point>>;
};

/** 팔 위에 세로 줄무늬를 잇는다 */
export const armStripe =
  (bust: Bust, left: Point, right: Point, from: string, stripe: string): Layer =>
  (p) => {
    for (const [side, to] of [
      [-1, left],
      [1, right],
    ] as const) {
      const { shoulder, elbow, hand } = jointsOf(bust, side, to);
      p.recolor(
        union(strand([...shoulder, 1], [...elbow, 1]), strand([...elbow, 1], [...hand, 1])),
        from,
        stripe,
      );
    }
  };

// ── 환자복 ──

const GOWN = tone('cream', 4);
const GOWN_STRIPE = tone('sage', 4);

/** 세로 줄무늬 환자복. stripeXs는 가운데에서 오른쪽 줄까지의 거리고, 왼쪽에도 같은 줄이 생긴다 */
export const gown =
  (bust: Bust, stripeXs: readonly number[]): Layer =>
  (p) => {
    wornOn(bust, 'cream', 4)(p);
    for (const x of stripeXs.flatMap((right) => [CX + right, CX - right - 2])) {
      p.recolor(box(x, 0, 2, STANDING.height), GOWN, GOWN_STRIPE);
    }
  };
/** 환자복 소매. 줄무늬가 팔을 따라 내려간다 */
export const gownArms = (bust: Bust, left: Point, right = left): readonly Layer[] => [
  ...arms(bust, { material: 'cream', base: 4 }, left, right),
  armStripe(bust, left, right, GOWN, GOWN_STRIPE),
];
