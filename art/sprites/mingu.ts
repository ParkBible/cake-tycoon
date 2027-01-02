import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { MINGU_BUILD as BUILD, topOn } from '../figure.ts';
import { frontArm, frontArms, frontLegs, hanging, type Reach, type Side } from '../front.ts';
import { hairOn, shadeOf } from '../hair.ts';
import { box, ellipse, shifted, union, without, type StrandPoint } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
  groundShadow,
  lowered,
  miniEyes,
  movedBy,
  stamped,
  type Layer,
  type MiniCanvas,
  type MiniLayers,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 민구: 덩치 큰 전직 격투기 선수. 새미보다 키가 크고 어깨가 넓다.
// 삐죽한 짧은 머리, 굵은 눈썹, 볼의 흉터, 남색 티셔츠 위에 분홍 프릴 앞치마, 손목 붕대.
// 자세가 바뀌어도 발이 제자리에 있게 그림 크기는 모두 같다.

export const CANVAS: MiniCanvas = { width: 48, height: 56, centerX: 24, groundY: 54 };
const CX = CANVAS.centerX;
const HAIR = 'night';
const { symmetric, strand, pair, stampMirrored } = centeredOn(CX);
const { drawLock, drawLockPair, drawParting } = hairOn(CX);

// ── 머리 ──

const FACE = symmetric([8, 10], [11, 16], [11, 23], [9, 27.6], [5, 30], [0, 30.4]);
const skull: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 11.6, 22, 2.2, 2.8))) p.cel(ear, 'skin', { line: 1 });
  p.cel(FACE, 'skin', { line: 1, shade: union(box(0, 0, CANVAS.width, 17), shadeOf(FACE, 1)) });
  // 귀와 볼 사이의 선을 지워 한 덩어리로 잇는다
  for (const x of [-11, 10]) p.fill(box(CX + x, 21, 1, 3), tone('skin', 3));
  p.stamp(['.q', 'q.'], CX + 6, 25, MINI_COLORS);
};

/** 정수리에서 사방으로 뻗은 삐죽한 가닥 */
const SPIKES: readonly (readonly StrandPoint[])[] = [
  [
    [-9, 12, 3],
    [-13, 8, 1.8],
    [-15, 5, 0.6],
  ],
  [
    [9, 12, 3],
    [13, 9, 1.8],
    [15, 6, 0.6],
  ],
  [
    [-6, 9, 4],
    [-9, 4, 2.2],
    [-9.6, 1, 0.6],
  ],
  [
    [6, 9, 4],
    [9, 5, 2.2],
    [11, 2, 0.6],
  ],
  [
    [2, 8, 4],
    [4, 4, 2.4],
    [6, 0.8, 0.6],
  ],
  [
    [-2, 8, 4],
    [-3, 4, 2.4],
    [-1.6, 0.8, 0.6],
  ],
];
/** 이마로 떨어지는 앞머리 */
const BANGS: readonly (readonly StrandPoint[])[] = [
  [
    [9, 9, 2.8],
    [9.6, 14, 1.9],
    [8.4, 18, 0.6],
  ],
  [
    [-8, 9, 2.8],
    [-9.6, 14, 1.9],
    [-8.4, 18, 0.6],
  ],
  [
    [5, 9, 3],
    [5.4, 14, 2],
    [3.4, 18, 0.6],
  ],
  [
    [-4.6, 9, 3],
    [-5, 14, 2],
    [-6.4, 18, 0.6],
  ],
  [
    [0, 9, 3.2],
    [0, 14, 2.2],
    [-2.4, 18.4, 0.6],
  ],
];
const DOME = ellipse(CX, 15, 10.6, 9.4);
const hair: Layer = (p) => {
  const look = { hair: HAIR, base: 2, shadeWidth: 1 } as const;
  drawLockPair(
    p,
    [
      [11, 12, 2.2],
      [11.6, 17, 1.4],
      [11, 21, 0.6],
    ],
    look,
  );
  for (const points of SPIKES) drawLock(p, points, look);
  p.fill(ellipse(CX, 9.6, 11, 5.4), tone(HAIR, 2));
  for (const points of BANGS) drawLock(p, points, look);
  p.fill(ellipse(CX, 8.4, 10, 4), tone(HAIR, 2));
  p.tint(
    without(
      without(DOME, shifted(DOME, 0, 1.6)),
      union(box(CX - 4, 0, 1, 30), box(CX + 3, 0, 1, 30)),
    ),
    1,
  );
  drawParting(p, HAIR, [-3, 13], [-3, 10], [-4, 6]);
  drawParting(p, HAIR, [3, 13], [3, 10], [4, 6]);
};

export interface Face {
  readonly brows: readonly string[];
  readonly eyes: Layer;
  readonly mouth: readonly string[];
}

const FIRM_BROW = ['KK...', '.KKKK', '...KK'];
/** 굵은 눈썹에 꾹 다문 입. 평소 얼굴이다 */
export const FIRM: Face = {
  brows: FIRM_BROW,
  eyes: miniEyes(CANVAS, {
    rows: ['KKKK', 'KPPK', 'KPPK', '.mm.'],
    apart: 3,
    top: 21,
    shine: { left: -6, right: 4, y: 1 },
  }),
  mouth: ['qqqq'],
};
export const PROUD: Face = {
  brows: ['.....', '.KKKK', 'KKK..'],
  eyes: miniEyes(CANVAS, { rows: ['.KK.', 'K..K'], apart: 3, top: 22 }),
  mouth: ['q..q', '.qq.'],
};
/** 눈썹 안쪽이 올라가고 눈을 감는다 */
export const GLOOMY: Face = {
  brows: ['...KK', '.KKK.', 'KK...'],
  eyes: miniEyes(CANVAS, { rows: ['K..K', '.KK.'], apart: 3, top: 22 }),
  mouth: ['.qq.', 'q..q'],
};
/** 아파서 질끈 감은 눈 */
export const WINCING: Face = {
  brows: ['.....', 'KK...', '..KKK'],
  eyes: miniEyes(CANVAS, { rows: ['KK..', '..KK', 'KK..'], apart: 3, top: 21 }),
  mouth: ['.qq.', 'qRRq'],
};
/** 눈썹이 가운데로 몰려 내려오고 눈이 가늘어진다 */
const GLARING: Face = {
  brows: ['KKK..', 'KKKKK', '..KKK', '....K'],
  eyes: miniEyes(CANVAS, {
    rows: ['KKK.', 'KPKK', '.KKK'],
    apart: 3,
    top: 22,
    shine: { left: -6, right: 4, y: 1 },
  }),
  mouth: ['.qq.', 'q..q'],
};
const SHOCKED: Face = {
  brows: ['.KKK.', 'K....', '.....'],
  eyes: miniEyes(CANVAS, {
    rows: ['.KKK.', 'KcccK', 'KcKcK', 'KcccK', '.KKK.'],
    apart: 2,
    top: 20,
  }),
  mouth: ['.qq.', 'qRRq', '.qq.'],
};

/** turn은 옆으로 돌린 만큼. 이목구비만 옮기고 머리카락은 그대로 둔다 */
export const headWith =
  ({ brows, eyes, mouth }: Face, turn = 0): Layer =>
  (p) => {
    skull(p);
    movedBy(turn, 0, (face) => {
      stampMirrored(face, ['r'], { apart: 7, top: 26 }, MINI_COLORS);
      eyes(face);
      face.stamp(mouth, CX - 2, 27, MINI_COLORS);
    })(p);
    hair(p);
    movedBy(turn, 0, (face) => {
      stampMirrored(face, brows, { apart: 2, top: 18 }, MINI_COLORS);
    })(p);
  };

// ── 몸 ──

const LEGS = frontLegs(CANVAS, BUILD, { leg: 'night', shoe: 'choco' });
/** 반소매 아래로 맨팔이 나오고 손목에 붕대를 감았다 */
export const ARM = { sleeve: 'navy', sleeveLength: 0.3, wrist: 'cream' } as const;
const armTo = (side: Side, reach: Reach): Layer => frontArm(CANVAS, BUILD, side, reach, ARM);
const armsTo = (reach: Reach): readonly Layer[] => frontArms(CANVAS, BUILD, reach, ARM);
const DOWN = hanging(BUILD);

const torso: Layer = (p) => {
  topOn(BUILD, 'navy')(p);
  p.stamp(['ssssss', '.ssss.'], CX - 3, 30, { s: tone('skin', 2) });
  for (const strap of pair(box(CX + 4, 30, 2, 7))) p.fill(strap, tone('rose', 3));
  const apron = symmetric([5, 35], [5.6, 39], [7, 41], [8, 46], [4, 47]);
  p.cel(apron, 'rose', { line: 1, shade: union(shadeOf(apron, 1.4), box(CX - 4, 43, 1, 4)) });
  // 어깨끈과 가슴께의 프릴
  stampMirrored(p, ['c.', 'cC', 'c.', 'cC', 'c.'], { apart: 5, top: 31 }, MINI_COLORS);
  p.stamp(['cCcCcCcCcC'], CX - 5, 35, MINI_COLORS);
  p.fill(box(CX - 7, 41, 14, 1), tone('cream', 4));
  p.stamp(['h.h', 'hhh', '.h.'], CX - 1, 37, MINI_COLORS);
};
export const SHADOW = groundShadow(CANVAS, 28);

// ── 젓기와 내주기 ──

const BOWL = symmetric([8, 42], [7.2, 45.4], [3.8, 48.4]);
/** 한 손은 볼을 안고 다른 손은 거품기를 쥔다. lean은 거품기가 기운 쪽 */
const stirring = (lean: Side): readonly Layer[] => {
  const gripX = 3 + lean * 2;
  const whiskX = 2 - lean * 2;
  return [
    (p) => {
      p.stroke(tone('silver', 0), [CX + whiskX - 1, 43], [CX + gripX - 1, 36]);
      p.stroke(tone('silver', 4), [CX + whiskX, 43], [CX + gripX, 36]);
      p.stroke(tone('silver', 0), [CX + whiskX + 1, 43], [CX + gripX + 1, 36]);
      p.cel(BOWL, 'sage', { line: 1, shade: shadeOf(BOWL, 2) });
      p.fill(box(CX - 6, 43, 12, 1), tone('gold', 4));
      p.fill(box(CX - 5, 44, 8, 1), tone('gold', 3));
    },
    armTo(-1, { hand: [7.6, 43.4] }),
    armTo(1, { hand: [gripX, 34.8], toward: [1, 1] }),
  ];
};

const servedCake: Layer = (p) => {
  p.cel(box(CX + 11, 23, 13, 3, 1), 'silver', { base: 4, line: 1 });
  p.cel(box(CX + 13, 16, 10, 8, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX + 14, 20, 8, 2), tone('gold', 3));
  p.fill(box(CX + 14, 21, 8, 1), tone('gold', 2));
  p.stamp(['..G.', '.RR.', 'RRRR'], CX + 16, 13, { ...MINI_COLORS, G: tone('leaf', 1) });
};
/** 접시를 받쳐 든 손 */
const SERVING: Reach = { hand: [16.4, 28] };

// ── 시무룩, 놀람 ──

const GLOOM_CLOUD: Layer = (p) => {
  const puffs = union(
    ellipse(CX - 5, 3.4, 4, 2.6),
    ellipse(CX + 1, 2.6, 4.6, 2.6),
    ellipse(CX + 7, 3.6, 3.6, 2.4),
  );
  p.cel(puffs, 'silver', { base: 2, line: 0, light: ellipse(CX, 2, 4, 1.4) });
};
/** 어깨와 고개가 처진 몸 */
const SLUMPED: readonly Layer[] = [
  LEGS,
  lowered(1, torso, ...armsTo(DOWN)),
  lowered(5, headWith(GLOOMY)),
];

// ── 째려보기 ──

/** 팔꿈치를 벌리고 두 주먹을 허리에 얹는다 */
const ON_HIPS: Reach = { hand: [7.4, 40], toward: [1, 0] };
/** 무서운 손님도 움찔하게 만드는 눈빛 */
const SPARKS: Layer = (p) => {
  const bolt = ['gg...', '.gg..', 'gggg.', '..gg.', '...gg'];
  stampMirrored(p, bolt, { apart: 19, top: 15 }, MINI_COLORS);
};

/** 번쩍 든 두 손. 엄지만 머리 쪽으로 벌려 손바닥을 편 것처럼 보이게 한다 */
const RAISED: Reach = { hand: [16.4, 27.4] };
const thumbs: Layer = (p) => {
  for (const thumb of pair(strand([14, 25.4, 1.3], [15.4, 27, 1.4]))) {
    p.cel(thumb, 'skin', { line: 1 });
  }
};

// ── 선수 시절 ──

const fighterBody: Layer = (p) => {
  topOn(BUILD, 'skin')(p);
  const muscle = tone('skin', 2);
  p.fill(union(box(CX - 6, 36, 5, 1), box(CX + 1, 36, 5, 1), box(CX, 37, 1, 4)), muscle);
  const shorts = symmetric([7.8, 40], [9.4, 47.4], [2.6, 48.4]);
  p.cel(shorts, 'red', { base: 2, line: 1, shade: union(shadeOf(shorts, 2), box(CX, 44, 1, 5)) });
  p.fill(box(CX - 8, 40, 16, 2), tone('gold', 3));
  p.fill(box(CX - 8, 42, 16, 1), tone('gold', 1));
};
/** 팔꿈치는 옆구리로 내리고 두 주먹만 턱 아래로 든다 */
const GUARD: Reach = { hand: [5.4, 34.6] };
const gloves: Layer = (p) => {
  for (const side of [-1, 1]) {
    const fist = strand([7 * side, 32.2, 3.6], [7.4 * side, 34.6, 3.8]);
    p.cel(fist, 'red', {
      base: 2,
      line: 1,
      shade: shadeOf(fist, 1.6),
      light: ellipse(CX + 6.8 * side - 1, 31.6, 1.4, 1.2),
    });
  }
};

// ── 입원 ──

/** 이불 밖으로는 어깨까지만 나온다 */
const gown: readonly Layer[] = [
  (p) => {
    topOn(BUILD, 'cream', 4)(p);
    for (const x of [-5, 4]) p.fill(box(CX + x, 33, 1, 12), tone('sage', 3));
    p.stamp(['ssssss', '.ssss.', '..ss..'], CX - 3, 30, { s: tone('skin', 2) });
  },
  ...frontArms(CANVAS, BUILD, DOWN, { sleeve: 'cream', sleeveBase: 4, sleeveLength: 0.64 }),
];
const NOSE_PLASTER = stamped(['cccc', 'cCCc'], CX - 2, 24);
/** 이불 밖으로 나온 깁스한 발 */
const legCast: Layer = (p) => {
  const cast = box(CX + 5, 37, 12, 11, 5);
  p.cel(cast, 'cream', { base: 4, line: 1, shade: shadeOf(cast, 2) });
  p.stamp(['rrrr', '.rr.'], CX + 9, 39, MINI_COLORS);
};

// ── 넘어짐 (엔딩). 의자째로 탁자 뒤로 넘어가서 두 발과 의자만 보인다 ──

const fallen: Layer = (p) => {
  const seat = symmetric([14, 47], [15, 56], [4, 57]);
  p.cel(seat, 'gold', { line: 1, shade: box(0, 53, CANVAS.width, 4) });
  p.cel(symmetric([10, 42], [13, 49], [4, 50]), 'rose', { line: 1 });
  for (let x = -12; x < 12; x += 2) p.fill(box(CX + x, 48, 1, 2), tone('cream', 4));
  for (const side of [-1, 1]) {
    const leg = strand([5 * side, 44, 3.4], [7 * side, 37, 3.2], [9 * side, 32, 2.8]);
    p.cel(leg, 'night', { line: 1, shade: shadeOf(leg, 1.4) });
    const shoe = strand([8 * side, 30, 3], [12 * side, 27.4, 3.4]);
    p.cel(shoe, 'choco', { base: 2, line: 1, light: ellipse(CX + 11 * side - 1, 26, 1.6, 1) });
  }
};
/** 쿵 하고 튀는 별 */
const impactStars: Layer = (p) => {
  p.stamp(['..g..', '..g..', 'ggcgg', '..g..', '..g..'], 1, 20, MINI_COLORS);
  p.stamp(['.g.', 'gcg', '.g.'], 43, 16, MINI_COLORS);
};

// ── 자세 ──

const stand = (...layers: readonly Layer[]): MiniLayers => ({ body: layers, around: [SHADOW] });

const dressed = (arms: readonly Layer[]): readonly Layer[] => [LEGS, torso, ...arms];

const POSES: Readonly<Record<MinguPose, MiniLayers>> = {
  stand: stand(...dressed(armsTo(DOWN)), headWith(FIRM)),
  'stir-1': stand(...dressed(stirring(-1)), headWith(FIRM)),
  'stir-2': stand(...dressed(stirring(1)), headWith(FIRM)),
  serve: stand(...dressed([armTo(-1, DOWN), armTo(1, SERVING), servedCake]), headWith(PROUD)),
  sulk: stand(...SLUMPED, GLOOM_CLOUD),
  glare: {
    body: [...dressed(armsTo(ON_HIPS)), headWith(GLARING)],
    around: [SHADOW, SPARKS],
  },
  fighter: stand(
    frontLegs(CANVAS, BUILD, { leg: 'skin', shoe: 'red' }),
    fighterBody,
    ...frontArms(CANVAS, BUILD, GUARD, { sleeve: 'skin', sleeveLength: 0.3, wrist: 'cream' }),
    gloves,
    headWith(FIRM),
  ),
  lying: { body: [headWith(GLOOMY), NOSE_PLASTER, bedFoot(CANVAS, 28), legCast] },
  patient: { body: [...gown, headWith(FIRM), NOSE_PLASTER, bedFoot(CANVAS, 36), legCast] },
  sad: stand(...SLUMPED),
  surprised: stand(...dressed([...armsTo(RAISED), thumbs]), headWith(SHOCKED)),
  fallen: { body: [fallen], around: [impactStars] },
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  drawMini(`mingu-${pose}`, CANVAS, POSES[pose]),
);
