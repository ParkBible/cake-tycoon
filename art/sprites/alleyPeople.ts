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
import { shadeOf } from '../hair.ts';
import { box, union, type Point } from '../mask.ts';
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
  mirroredX,
  risen,
  walkingArm,
  walkingLegs,
  type Arm,
  type Legs,
} from '../walk.ts';
import { HEADS, HEAD_CANVAS, NECK, head, type HeadId } from './customerHeads.ts';
import {
  BUTTONS,
  COLLAR,
  GOLD_CHAIN,
  HOOD,
  SAILOR,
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
  /** 소매가 덮는 만큼. 1이면 손목까지다 */
  readonly sleeveLength: number;
  /** 다리 위로 입은 옷. 아래에 있는 것부터 */
  readonly clothes: readonly Layer[];
  /** 앞쪽 팔까지 덮는 옷 */
  readonly over?: readonly Layer[];
  /** 남들보다 큰 키. 다리를 뺀 몸이 이만큼 올라간다 */
  readonly extraHeight?: number;
}

const shirt =
  (material: Material, base: Tone = 3): Layer =>
  (p) => {
    const body = symmetric([3.6, 24], [7, 26.4], [7.6, 31], [7, 36.6], [3, 37]);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 2) });
  };
/** 허리에서 퍼지는 치마. bottom은 치맛단의 높이 */
const skirt =
  (material: Material, bottom: number): Layer =>
  (p) => {
    const hem = 5 + (bottom - 30) * 0.4;
    const cloth = symmetric([5, 31], [6.4, 33], [hem, bottom - 1], [4, bottom]);
    const pleats = union(box(CX - 3, 34, 1, 8), box(CX + 2, 34, 1, 8));
    p.cel(cloth, material, { line: 1, shade: union(shadeOf(cloth, 2), pleats) });
  };
/** 어깨끈이 달린 장사꾼 앞치마 */
const APRON: Layer = (p) => {
  for (const x of [-1, 5]) p.fill(box(CX + x, 25, 1, 5), tone('sage', 1));
  const cloth = union(box(CX - 1, 29, 7, 5), box(CX - 3, 33, 11, 5, 1));
  p.cel(cloth, 'sage', { base: 2, line: 1, shade: shadeOf(cloth, 1) });
  p.stamp(['cccc', 'C..C'], CX + 1, 34, MINI_COLORS);
};
const STRIPES: Layer = (p) => {
  for (const y of [28, 31, 34]) {
    p.recolor(box(CX - 8, y, 16, 1), tone('cream', 4), tone('sage', 2));
  }
};

export const turned = (...layers: readonly Layer[]): Layer => movedBy(TURN, 0, ...layers);

/** 덩치가 큰 사람의 품이 넓은 웃옷 */
const bigShirt =
  (material: Material, base: Tone): Layer =>
  (p) => {
    const body = symmetric([4, 24], [9, 26], [11, 31], [10.6, 38], [4, 39.6]);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 2) });
  };

type WalkerId = FolkId | PasserbyLook;

export const OUTFITS: Readonly<Record<WalkerId, Outfit>> = {
  deokbae: {
    head: 'relaxed',
    leg: 'hazel',
    shoe: 'choco',
    sleeve: 'cream',
    sleeveLength: 0.55,
    clothes: [shirt('cream', 4), STRIPES, APRON],
  },
  'tea-grandpa': {
    head: 'grandpa',
    leg: 'night',
    shoe: 'choco',
    sleeve: 'caramel',
    sleeveLength: 0.8,
    clothes: [shirt('caramel', 2), turned(SHIRT_AND_TIE)],
  },
  sundeok: {
    head: 'granny',
    leg: 'cream',
    shoe: 'berry',
    sleeve: 'rose',
    sleeveLength: 0.8,
    clothes: [skirt('berry', 40), shirt('rose')],
    over: [SHAWL],
  },
  yuna: {
    head: 'student',
    leg: 'cream',
    shoe: 'choco',
    sleeve: 'cream',
    sleeveLength: 0.8,
    clothes: [shirt('cream', 4), skirt('navy', 37.6), turned(SAILOR)],
  },
  sanggu: {
    head: 'sanggu',
    leg: 'cream',
    shoe: 'berry',
    sleeve: 'lilac',
    sleeveLength: 0.9,
    clothes: [shirt('lilac', 2), turned(GOLD_CHAIN)],
  },
  duchil: {
    head: 'duchil',
    leg: 'night',
    shoe: 'cream',
    sleeve: 'night',
    sleeveLength: 0.9,
    clothes: [bigShirt('night', 2), turned(TRACKSUIT)],
    extraHeight: 3,
  },
  chan: {
    head: 'chan',
    leg: 'navy',
    shoe: 'red',
    sleeve: 'sky',
    sleeveLength: 0.9,
    clothes: [shirt('sky', 2), turned(HOOD)],
  },
  hangyeol: {
    head: 'hangyeol',
    leg: 'cream',
    shoe: 'night',
    sleeve: 'cream',
    sleeveLength: 0.9,
    clothes: [shirt('cream', 4), turned(WHITE_SUIT)],
  },
  bob: {
    head: 'bob',
    leg: 'skin',
    shoe: 'choco',
    sleeve: 'sage',
    sleeveLength: 0.8,
    clothes: [shirt('sage'), skirt('hazel', 39), turned(COLLAR)],
  },
  short: {
    head: 'short',
    leg: 'navy',
    shoe: 'choco',
    sleeve: 'gold',
    sleeveLength: 0.8,
    clothes: [shirt('gold'), turned(BUTTONS)],
  },
  curly: {
    head: 'curly',
    leg: 'skin',
    shoe: 'berry',
    sleeve: 'leaf',
    sleeveLength: 0.8,
    clothes: [shirt('leaf'), skirt('cream', 39), turned(COLLAR)],
  },
  bun: {
    head: 'bun',
    leg: 'night',
    shoe: 'berry',
    sleeve: 'lilac',
    sleeveLength: 0.8,
    clothes: [shirt('lilac'), turned(COLLAR)],
  },
};

export const SHOULDER: Point = [6, 28.4];
const HAND: Point = [7, 35];
/** 딱밤 맞은 이마를 감싼 손. 곧게 뻗으면 팔이 얼굴만큼 길어 보여서 팔꿈치를 굽힌다 */
export const HOLDING_HEAD = {
  elbow: [11, 24],
  hand: [6, 15],
  sleeveLength: 0.45,
} as const satisfies Partial<Arm>;

/** 옷에 맞춘 팔과 다리 */
export function limbsOf({ sleeve, sleeveLength, leg, shoe, extraHeight = 0 }: Outfit): {
  readonly arm: Omit<Arm, 'shoulder' | 'hand'>;
  readonly legs: Legs;
} {
  return {
    arm: { radius: 2.2, sleeve, sleeveLength },
    legs: { hipY: 35 - extraHeight, radius: 2.4, leg, shoe },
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
  const { arm, legs } = limbsOf(outfit);
  const farArm = { ...arm, shoulder: SHOULDER };
  const nearArm = { ...arm, shoulder: mirroredX(SHOULDER), hand: mirroredX(HAND) };
  const onBody = (...layers: readonly Layer[]) => movedBy(0, -extraHeight, risen(pose, ...layers));
  return drawMini(name, CANVAS, {
    body: [
      ...(isHoldingHead
        ? []
        : [onBody(walkingArm(CANVAS, pose, 'far', { ...farArm, hand: HAND }))]),
      walkingLegs(CANVAS, pose, legs),
      onBody(
        NECK,
        ...clothes,
        walkingArm(CANVAS, pose, 'near', nearArm),
        ...over,
        ...behind,
        head(hairline),
        ...front,
        turned(faces[isHoldingHead ? 'upset' : 'calm'], ...worn),
        ...(isHoldingHead ? [drawnArm(CANVAS, 'far', { ...farArm, ...HOLDING_HEAD })] : []),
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
