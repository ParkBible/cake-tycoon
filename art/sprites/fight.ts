import {
  FIGHTER_POSES,
  FOE_POSES,
  GANG_IDS,
  type FighterPose,
  type FoePose,
  type GangId,
} from '../../src/data/alley/cast.ts';
import type { CustomerMood } from '../../src/data/customers.ts';
import { MINGU_BUILD, elbowTo, type Build } from '../figure.ts';
import type { Point } from '../mask.ts';
import {
  MINI_COLORS,
  drawMini,
  groundShadow,
  pasted,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import {
  TURN,
  drawnArm,
  mirroredX,
  standingLegs,
  type Arm,
  type Footing,
  type ArmClothes,
} from '../walk.ts';
import { centeredOn } from '../centered.ts';
import * as folk from './alleyPeople.ts';
import { HEADS, NECK, head } from './customerHeads.ts';
import * as mingu from './mingu.ts';
import * as walk from './minguWalk.ts';

// 골목에서 싸우는 그림. 팔다리를 뻗어도 잘리지 않게 도화지가 넓다.
// 몸과 옷과 머리는 걷는 그림에서 그대로 가져오고 팔다리의 자리만 다르다.

const CANVAS: MiniCanvas = { width: 80, height: 62, centerX: 40, groundY: 60 };
const CX = CANVAS.centerX;
const { stroke } = centeredOn(CX);

/** 몸을 쓰는 자세. 손은 어깨처럼 몸을 따라 움직이고, 발은 땅에 남는다 */
interface Stance extends Footing {
  /** 다리를 뺀 몸이 제자리에서 옮겨 간 거리 */
  readonly shift: Point;
  readonly nearHand: Point;
  readonly farHand: Point;
  /** 바깥선을 두른 뒤에 얹는 바람 가르는 선이나 별 */
  readonly effects?: readonly Layer[];
}

const foot = (x: number, lift = 0) => ({ x, lift });
/** 걷는 그림에서 가져온 몸과 팔을 이 도화지에 놓는다. drop은 걷는 그림보다 내려오는 거리 */
function placedBody(from: MiniCanvas, drop: number, [dx, dy]: Point) {
  const top = drop + dy;
  const moved = ([x, y]: Point): Point => [x + dx, y + top];
  return {
    onBody: (...layers: readonly Layer[]): Layer =>
      pasted(from, CX - from.centerX + dx, top, ...layers),
    armOf: (side: 'near' | 'far', { shoulder, hand, elbow, ...arm }: Arm): Layer =>
      drawnArm(CANVAS, side, {
        ...arm,
        shoulder: moved(shoulder),
        hand: moved(hand),
        ...(elbow && { elbow: moved(elbow) }),
      }),
  };
}
/** 몸 틀의 어깨에서 손까지 이은 팔 */
function armTo(build: Build, side: 'near' | 'far', hand: Point, clothes: ArmClothes): Arm {
  const shoulder = side === 'near' ? mirroredX(build.shoulder) : build.shoulder;
  const elbow = elbowTo(shoulder, build.arm, hand);
  return { ...clothes, radius: build.arm.radius, shoulder, hand, ...(elbow && { elbow }) };
}
const WIND = tone('cream', 4);
/** 밝은 하늘 앞에서도 또렷하게 바깥선까지 그려 둔다 */
const STAR = [
  '....K....',
  '...KgK...',
  '.KKKgKKK.',
  'KggcggggK',
  '.KgcgggK.',
  '..KgggK..',
  '.KggKggK.',
  '.KgK.KgK.',
  '..K...K..',
];
const starAt =
  (x: number, y: number): Layer =>
  (p) =>
    void p.stamp(STAR, CX + x, y, MINI_COLORS);
/** 딱! 하고 부딪히는 자리 */
const impactAt =
  (x: number, y: number): Layer =>
  (p) => {
    for (const [dx, dy] of [
      [0, -5],
      [4, -3],
      [5, 1],
      [3, 5],
      [-3, -4],
    ] as const) {
      stroke(p, tone('gold', 3), [x + dx * 0.6, y + dy * 0.6], [x + dx * 1.5, y + dy * 1.5]);
    }
  };

// ── 양아치 ──

const FOE_STANCES: Readonly<Record<FoePose, Stance & { readonly mood: CustomerMood }>> = {
  'wind-high': {
    near: foot(-7),
    far: foot(4),
    shift: [-3, 0],
    nearHand: [-14, 19],
    farHand: [9, 27],
    mood: 'calm',
  },
  'strike-high': {
    near: foot(-9),
    far: foot(8),
    shift: [6, 1],
    nearHand: [-9, 33],
    farHand: [22, 23],
    mood: 'calm',
    effects: [
      (p) => {
        stroke(p, WIND, [18, 36], [25, 35], [32, 36]);
        stroke(p, WIND, [14, 48], [22, 47], [30, 45]);
      },
    ],
  },
  'wind-low': {
    near: foot(-10, 4),
    far: foot(3),
    shift: [-2, 3],
    nearHand: [-12, 27],
    farHand: [12, 26],
    mood: 'calm',
  },
  'strike-low': {
    near: foot(20, 3),
    far: foot(-4),
    shift: [-4, 3],
    nearHand: [-13, 28],
    farHand: [8, 24],
    mood: 'calm',
    effects: [
      (p) => {
        stroke(p, WIND, [2, 59], [12, 60], [24, 59]);
        stroke(p, WIND, [10, 50], [20, 51], [26, 54]);
      },
    ],
  },
  dizzy: {
    near: foot(-5),
    far: foot(5),
    shift: [1, 2],
    nearHand: [-8, 36],
    farHand: [9, 36],
    mood: 'upset',
    effects: [starAt(-19, 5), starAt(-3, 0), starAt(13, 6)],
  },
  ouch: {
    near: foot(-8),
    far: foot(6, 3),
    shift: [-6, 1],
    nearHand: [-14, 27],
    farHand: folk.HOLDING_HEAD.hand,
    mood: 'upset',
    effects: [impactAt(9, 25)],
  },
};

function drawFoe(id: GangId, pose: FoePose): SpriteSource {
  const { near, far, shift, nearHand, farHand, mood, effects = [] } = FOE_STANCES[pose];
  const outfit = folk.OUTFITS[id];
  const { head: look, clothes, extraHeight = 0 } = outfit;
  const { behind, hairline, front, worn, faces } = HEADS[look];
  const { build, arm, legs } = folk.limbsOf(outfit);
  const drop = CANVAS.groundY - folk.CANVAS.groundY;
  const { onBody, armOf } = placedBody(folk.CANVAS, drop - extraHeight, shift);
  // 이마를 감싼 손은 얼굴보다 앞에 온다
  const isHoldingHead = pose === 'ouch';
  const farArm = armOf('far', {
    ...armTo(build, 'far', farHand, arm),
    ...(isHoldingHead && folk.HOLDING_HEAD),
  });
  return drawMini(`fight-${id}-${pose}`, CANVAS, {
    body: [
      ...(isHoldingHead ? [] : [farArm]),
      standingLegs(CANVAS, { near, far }, { ...legs, hipY: legs.hipY + drop + shift[1] }),
      onBody(NECK, ...clothes),
      armOf('near', armTo(build, 'near', nearHand, arm)),
      onBody(...behind, head(hairline), ...front, folk.turned(faces[mood], ...worn)),
      ...(isHoldingHead ? [farArm] : []),
    ],
    around: [groundShadow(CANVAS, 24), ...effects],
  });
}

// ── 민구 ──

const FIGHTER_STANCES: Readonly<Record<FighterPose, Stance & { readonly face: mingu.Face }>> = {
  guard: {
    near: foot(-7),
    far: foot(6),
    shift: [0, 1],
    nearHand: [4, 34],
    farHand: [14, 31],
    face: mingu.FIRM,
  },
  duck: {
    near: foot(-9),
    far: foot(8),
    shift: [-2, 9],
    nearHand: [6, 31],
    farHand: [14, 30],
    face: mingu.FIRM,
  },
  jump: {
    near: foot(-5, 5),
    far: foot(6, 7),
    shift: [0, -3],
    nearHand: [-15, 29],
    farHand: [16, 28],
    face: mingu.FIRM,
  },
  flick: {
    near: foot(-9),
    far: foot(9),
    shift: [5, 1],
    nearHand: [-11, 40],
    farHand: [24, 24],
    face: mingu.PROUD,
    effects: [impactAt(32, 31)],
  },
  hurt: {
    near: foot(-6),
    far: foot(7, 2),
    shift: [-5, 1],
    nearHand: [-15, 33],
    farHand: [13, 38],
    face: mingu.WINCING,
    effects: [impactAt(12, 34)],
  },
  down: {
    near: foot(-9),
    far: foot(7),
    shift: [-1, 11],
    nearHand: [-12, 43],
    farHand: [12, 41],
    face: mingu.GLOOMY,
    effects: [
      (p) =>
        void p.stamp(['.t.', 'tTt', 'tTt', '.t.'], CX + 13, 14, {
          t: tone('sky', 1),
          T: tone('sky', 3),
        }),
    ],
  },
};

/** 앞치마 끝에서 땅까지 */
const HEM_GAP = 3;
/** 몸을 이만큼 낮추면 쪼그려 앉은 것으로 본다 */
const CROUCH_Y = 6;

function drawFighter(pose: FighterPose): SpriteSource {
  const { near, far, shift, nearHand, farHand, face, effects = [] } = FIGHTER_STANCES[pose];
  const [, dy] = shift;
  const drop = CANVAS.groundY - mingu.CANVAS.groundY;
  const { onBody, armOf } = placedBody(mingu.CANVAS, drop, shift);
  // 몸을 낮추면 앞치마가 땅에 닿는 데서 끝나고, 무릎을 굽힌 발이 그 앞에 온다
  const lowestY = CANVAS.groundY - HEM_GAP;
  const legs = standingLegs(
    CANVAS,
    { near, far },
    { ...walk.LEGS, hipY: Math.min(walk.LEGS.hipY + drop + dy, lowestY - 4) },
  );
  const torso = pasted({ ...CANVAS, height: lowestY }, 0, 0, onBody(walk.torso));
  const isCrouching = dy >= CROUCH_Y;
  return drawMini(`fight-mingu-${pose}`, CANVAS, {
    body: [
      armOf('far', armTo(MINGU_BUILD, 'far', farHand, mingu.ARM)),
      ...(isCrouching ? [torso, legs] : [legs, torso]),
      armOf('near', armTo(MINGU_BUILD, 'near', nearHand, mingu.ARM)),
      onBody(mingu.headWith(face, TURN)),
    ],
    around: [groundShadow(CANVAS, 30), ...effects],
  });
}

export const FIGHT_SPRITES: readonly SpriteSource[] = [
  ...FIGHTER_POSES.map(drawFighter),
  ...GANG_IDS.flatMap((id) => FOE_POSES.map((pose) => drawFoe(id, pose))),
];
