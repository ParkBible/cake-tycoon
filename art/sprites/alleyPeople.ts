import {
  ALLEY_POSES,
  FOLK_IDS,
  GANG_IDS,
  PASSERBY_LOOKS,
  WALK_FRAMES,
  type AlleyPose,
  type FolkId,
  type PasserbyLook,
} from '../../src/data/alley/cast.ts';
import { centeredOn } from '../centered.ts';
import { BIG_BUILD, FOLK_BUILD, legTopOf, topOn, type Build } from '../figure.ts';
import { shadeOf } from '../hair.ts';
import { box, union } from '../mask.ts';
import {
  MINI_COLORS,
  drawMini,
  groundShadow,
  movedBy,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import {
  TURN,
  drawnArm,
  risen,
  walkingArm,
  walkingLegs,
  type Arm,
  type Legs,
  type ArmClothes,
} from '../walk.ts';
import { HEADS, HEAD_CANVAS, NECK, head, type HeadId } from './customerHeads.ts';
import {
  BUTTONS,
  COLLAR,
  GOLD_CHAIN,
  HOOD,
  SCHOOL_VEST,
  SHAWL,
  SHIRT_AND_TIE,
  TRACKSUIT,
  WHITE_SUIT,
} from './customers.ts';

// 골목에서 만나는 이웃과 지나가는 사람. 머리는 가게에 오는 손님과 같고, 다리까지 다 보인다.

export const CANVAS: MiniCanvas = { ...HEAD_CANVAS, height: 44, groundY: 42 };
const CX = CANVAS.centerX;
const { symmetric } = centeredOn(CX);

export interface Outfit {
  readonly head: HeadId;
  readonly leg: Material;
  readonly shoe: Material;
  readonly sleeve: Material;
  /** 윗옷의 바탕 밝기가 보통(3)이 아니면 소매도 맞춘다 */
  readonly sleeveBase?: Tone;
  /** 소매가 덮는 만큼. 0.7을 넘으면 손까지 가린다 */
  readonly sleeveLength: number;
  /** 다리 위로 입은 옷. 아래에 있는 것부터 */
  readonly clothes: readonly Layer[];
  /** 앞쪽 팔까지 덮는 옷 */
  readonly over?: readonly Layer[];
  /** 남들보다 큰 키. 다리를 뺀 몸이 이만큼 올라간다 */
  readonly extraHeight?: number;
  /** 적지 않으면 보통 체형이다 */
  readonly build?: Build;
}

const shirt = (material: Material, base: Tone = 3): Layer => topOn(FOLK_BUILD, material, base);
/** 허리에서 퍼지는 치마. bottom은 치맛단의 높이 */
const skirt =
  (material: Material, bottom: number): Layer =>
  (p) => {
    const hem = 4.6 + (bottom - 30) * 0.36;
    const cloth = symmetric([4.6, 31], [5.6, 33], [hem, bottom - 1], [4, bottom]);
    const pleats = union(box(CX - 3, 34, 1, 8), box(CX + 2, 34, 1, 8));
    p.cel(cloth, material, { line: 1, shade: union(shadeOf(cloth, 2), pleats) });
  };
/** 교복 치마의 체크무늬 */
const CHECKS: Layer = (p) => {
  for (const x of [-3, 2]) {
    p.recolor(box(CX + x, 33, 1, 8), tone('silver', 2), tone('navy', 4));
  }
  const check = box(CX - 8, 35, 16, 1);
  p.recolor(check, tone('silver', 3), tone('navy', 4));
  p.recolor(check, tone('silver', 2), tone('navy', 3));
};
/** 어깨끈이 달린 장사꾼 앞치마 */
const APRON: Layer = (p) => {
  for (const x of [-1, 5]) p.fill(box(CX + x, 25, 1, 5), tone('sage', 1));
  const cloth = union(box(CX - 1, 29, 7, 4), box(CX - 2, 32, 9, 5, 1));
  p.cel(cloth, 'sage', { base: 2, line: 1, shade: shadeOf(cloth, 1) });
  p.stamp(['cccc', 'C..C'], CX + 1, 33, MINI_COLORS);
};
const STRIPES: Layer = (p) => {
  for (const y of [28, 31, 34]) {
    p.recolor(box(CX - 8, y, 16, 1), tone('cream', 4), tone('sage', 2));
  }
};

export const turned = (...layers: readonly Layer[]): Layer => movedBy(TURN, 0, ...layers);

type WalkerId = FolkId | PasserbyLook;

export const OUTFITS: Readonly<Record<WalkerId, Outfit>> = {
  deokbae: {
    head: 'relaxed',
    leg: 'hazel',
    shoe: 'choco',
    sleeve: 'cream',
    sleeveBase: 4,
    sleeveLength: 0.36,
    clothes: [shirt('cream', 4), STRIPES, APRON],
  },
  'tea-grandpa': {
    head: 'grandpa',
    leg: 'night',
    shoe: 'choco',
    sleeve: 'caramel',
    sleeveBase: 2,
    sleeveLength: 0.64,
    clothes: [shirt('caramel', 2), turned(SHIRT_AND_TIE)],
  },
  sundeok: {
    head: 'granny',
    leg: 'cream',
    shoe: 'berry',
    sleeve: 'rose',
    sleeveLength: 0.64,
    clothes: [skirt('berry', 39.4), shirt('rose')],
    over: [SHAWL],
  },
  yuna: {
    head: 'student',
    leg: 'night',
    shoe: 'choco',
    sleeve: 'cream',
    sleeveBase: 4,
    sleeveLength: 0.64,
    clothes: [shirt('navy', 2), skirt('silver', 37.6), CHECKS, turned(SCHOOL_VEST)],
  },
  sanggu: {
    head: 'sanggu',
    leg: 'night',
    shoe: 'berry',
    sleeve: 'lilac',
    sleeveBase: 2,
    sleeveLength: 0.7,
    clothes: [shirt('lilac', 2), turned(GOLD_CHAIN)],
  },
  duchil: {
    head: 'duchil',
    leg: 'night',
    shoe: 'cream',
    sleeve: 'night',
    sleeveBase: 2,
    sleeveLength: 0.7,
    clothes: [topOn(BIG_BUILD, 'night', 2), turned(TRACKSUIT)],
    extraHeight: 3,
    build: BIG_BUILD,
  },
  chan: {
    head: 'chan',
    leg: 'navy',
    shoe: 'red',
    sleeve: 'sky',
    sleeveBase: 2,
    sleeveLength: 0.7,
    clothes: [shirt('sky', 2), turned(HOOD)],
  },
  hangyeol: {
    head: 'hangyeol',
    leg: 'cream',
    shoe: 'night',
    sleeve: 'cream',
    sleeveBase: 4,
    sleeveLength: 0.7,
    clothes: [shirt('cream', 4), turned(WHITE_SUIT)],
  },
  bob: {
    head: 'bob',
    leg: 'skin',
    shoe: 'choco',
    sleeve: 'sage',
    sleeveLength: 0.64,
    clothes: [shirt('sage'), skirt('hazel', 38.4), turned(COLLAR)],
  },
  short: {
    head: 'short',
    leg: 'navy',
    shoe: 'choco',
    sleeve: 'gold',
    sleeveLength: 0.64,
    clothes: [shirt('gold'), turned(BUTTONS)],
  },
  curly: {
    head: 'curly',
    leg: 'skin',
    shoe: 'berry',
    sleeve: 'leaf',
    sleeveLength: 0.64,
    clothes: [shirt('leaf'), skirt('cream', 38.4), turned(COLLAR)],
  },
  bun: {
    head: 'bun',
    leg: 'night',
    shoe: 'berry',
    sleeve: 'lilac',
    sleeveLength: 0.64,
    clothes: [shirt('lilac'), turned(COLLAR)],
  },
};

/** 딱밤 맞은 이마를 감싼 손. 곧게 뻗으면 팔이 얼굴만큼 길어 보여서 팔꿈치를 굽힌다 */
export const HOLDING_HEAD = {
  elbow: [11, 24],
  hand: [6, 15],
  sleeveLength: 0.6,
} as const satisfies Partial<Arm>;

/** 옷에 맞춘 팔과 다리 */
export function limbsOf({
  sleeve,
  sleeveBase,
  sleeveLength,
  leg,
  shoe,
  build = FOLK_BUILD,
  extraHeight = 0,
}: Outfit): { readonly build: Build; readonly arm: ArmClothes; readonly legs: Legs } {
  return {
    build,
    arm: { sleeve, sleeveLength, ...(sleeveBase && { sleeveBase }) },
    legs: { hipY: legTopOf(build) - extraHeight, size: build.leg, leg, shoe },
  };
}

/** 이마를 감싸면 울상이 되고, 감싼 손은 얼굴보다 앞에 온다 */
function drawPerson(
  name: string,
  id: WalkerId,
  pose: AlleyPose,
  isHoldingHead: boolean,
): SpriteSource {
  const outfit = OUTFITS[id];
  const { head: look, clothes, over = [], extraHeight = 0 } = outfit;
  const { behind, hairline, front, worn, faces } = HEADS[look];
  const { build, arm, legs } = limbsOf(outfit);
  const onBody = (...layers: readonly Layer[]) => movedBy(0, -extraHeight, risen(pose, ...layers));
  return drawMini(name, CANVAS, {
    body: [
      ...(isHoldingHead ? [] : [onBody(walkingArm(CANVAS, pose, 'far', build, arm))]),
      walkingLegs(CANVAS, pose, legs),
      onBody(
        NECK,
        ...clothes,
        walkingArm(CANVAS, pose, 'near', build, arm),
        ...over,
        ...behind,
        head(hairline),
        ...front,
        turned(faces[isHoldingHead ? 'upset' : 'calm'], ...worn),
        ...(isHoldingHead
          ? [
              drawnArm(CANVAS, 'far', {
                ...arm,
                shoulder: build.shoulder,
                radius: build.arm.radius,
                ...HOLDING_HEAD,
              }),
            ]
          : []),
      ),
    ],
    around: [groundShadow(CANVAS, 20)],
  });
}

export const ALLEY_PEOPLE: readonly SpriteSource[] = [
  ...[...FOLK_IDS, ...PASSERBY_LOOKS].flatMap((id) =>
    ALLEY_POSES.map((pose) => drawPerson(`alley-${id}-${pose}`, id, pose, false)),
  ),
  ...GANG_IDS.flatMap((id) =>
    WALK_FRAMES.map((frame) => drawPerson(`alley-${id}-flee-${frame}`, id, `walk-${frame}`, true)),
  ),
];
