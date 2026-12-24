import {
  ALLEY_POSES,
  GANG_IDS,
  NEIGHBOR_IDS,
  PASSERBY_LOOKS,
  type AlleyPose,
  type GangId,
  type NeighborId,
  type PasserbyLook,
} from '../../src/data/alley/cast.ts';
import type { CustomerLook } from '../../src/data/customers.ts';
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
import { TURN, risen, walkingArm, walkingLegs, mirroredX } from '../walk.ts';
import { HEADS, HEAD_CANVAS, NECK, head } from './customerHeads.ts';
import {
  BUTTONS,
  COLLAR,
  GOLD_CHAIN,
  HOOD,
  SAILOR,
  SHAWL,
  SHIRT_AND_TIE,
  TRACKSUIT,
} from './customers.ts';

// 골목에서 만나는 이웃과 지나가는 사람. 머리는 가게에 오는 손님과 같고, 다리까지 다 보인다.

export const CANVAS: MiniCanvas = { ...HEAD_CANVAS, height: 44, groundY: 42 };
const CX = CANVAS.centerX;
const { symmetric } = centeredOn(CX);

export interface Outfit {
  readonly head: CustomerLook;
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

type FolkId = NeighborId | GangId | PasserbyLook;

export const OUTFITS: Readonly<Record<FolkId, Outfit>> = {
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

function drawPerson(id: FolkId, pose: AlleyPose): SpriteSource {
  const outfit = OUTFITS[id];
  const { head: look, leg, shoe, sleeve, sleeveLength, clothes } = outfit;
  const { over = [], extraHeight = 0 } = outfit;
  const { behind, hairline, front, worn, faces } = HEADS[look];
  const arm = { radius: 2.2, sleeve, sleeveLength };
  const onBody = (...layers: readonly Layer[]) => movedBy(0, -extraHeight, risen(pose, ...layers));
  return drawMini(`alley-${id}-${pose}`, CANVAS, {
    body: [
      onBody(walkingArm(CANVAS, pose, 'far', { ...arm, shoulder: SHOULDER, hand: HAND })),
      walkingLegs(CANVAS, pose, { hipY: 35 - extraHeight, radius: 2.4, leg, shoe }),
      onBody(
        NECK,
        ...clothes,
        walkingArm(CANVAS, pose, 'near', {
          ...arm,
          shoulder: mirroredX(SHOULDER),
          hand: mirroredX(HAND),
        }),
        ...over,
        ...behind,
        head(hairline),
        ...front,
        turned(faces.calm, ...worn),
      ),
    ],
    around: [groundShadow(CANVAS, 20)],
  });
}

export const ALLEY_PEOPLE: readonly SpriteSource[] = [
  ...NEIGHBOR_IDS,
  ...GANG_IDS,
  ...PASSERBY_LOOKS,
].flatMap((id) => ALLEY_POSES.map((pose) => drawPerson(id, pose)));
