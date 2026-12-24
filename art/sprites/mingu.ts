import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { hairOn, shadeOf } from '../hair.ts';
import { box, ellipse, shifted, union, without, type Point, type StrandPoint } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
  feet,
  groundShadow,
  lowered,
  miniEyes,
  movedBy,
  stamped,
  type Layer,
  type MiniCanvas,
  type MiniLayers,
} from '../mini.ts';
import type { Painter } from '../painter.ts';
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

const LEGS = feet(CANVAS, { apart: 2, height: 9 }, 'night', 'choco');

/** 팔꿈치 아래. 손목에 붕대를 감고 끝에 주먹을 쥔다 */
const drawForearm = (p: Painter, [elbowX, elbowY]: Point, [handX, handY]: Point): void => {
  const along = (t: number): StrandPoint => [
    elbowX + (handX - elbowX) * t,
    elbowY + (handY - elbowY) * t,
    2.6,
  ];
  const arm = strand(along(0), along(1));
  p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 1) });
  p.cel(strand(along(0.4), along(0.6)), 'cream', { base: 4, line: 1 });
  const fist = ellipse(CX + handX, handY, 2.6);
  p.cel(fist, 'skin', { line: 1, shade: shadeOf(fist, 1) });
};
const armDown =
  (side: -1 | 1): Layer =>
  (p) =>
    drawForearm(p, [12.6 * side, 36], [13.5 * side, 45.5]);
/** 어깨에서 팔꿈치까지 덮는 반소매. 팔꿈치가 가는 쪽으로 기운다 */
const sleeve =
  (side: -1 | 1, elbow: Point = [12.4, 36.2]): Layer =>
  (p) => {
    const mask = strand([9.6 * side, 33, 3], [elbow[0] * side, elbow[1], 3]);
    p.cel(mask, 'navy', { line: 1, shade: shadeOf(mask, 1) });
  };
const torso: Layer = (p) => {
  const shirt = symmetric([5, 29], [11, 31], [11, 40], [10, 49], [5, 50]);
  p.cel(shirt, 'navy', { line: 1, shade: shadeOf(shirt, 2) });
  p.stamp(['ssssss', '.ssss.'], CX - 3, 30, { s: tone('skin', 2) });
  const skirt = symmetric([6, 35], [7, 40], [9, 48], [5, 49]);
  for (const strap of pair(box(CX - 7, 30, 3, 7))) p.fill(strap, tone('rose', 3));
  p.cel(skirt, 'rose', { line: 1, shade: union(shadeOf(skirt, 1.4), box(CX - 4, 45, 1, 4)) });
  // 어깨끈과 가슴께의 프릴
  stampMirrored(p, ['c.', 'cC', 'c.', 'cC', 'c.'], { apart: 7, top: 31 }, MINI_COLORS);
  p.stamp(['cCcCcCcCcCcC'], CX - 6, 35, MINI_COLORS);
  p.fill(box(CX - 8, 42, 16, 1), tone('cream', 4));
  p.stamp(['h.h', 'hhh', '.h.'], CX - 1, 37, MINI_COLORS);
};
export const SHADOW = groundShadow(CANVAS, 28);
const bothSides = (part: (side: -1 | 1) => Layer): readonly Layer[] => [part(-1), part(1)];
const sleevesTo = (elbow: Point): readonly Layer[] => [sleeve(-1, elbow), sleeve(1, elbow)];
const SLEEVES = [sleeve(-1), sleeve(1)] as const;
const DRESSED: readonly Layer[] = [LEGS, ...bothSides(armDown), torso, ...SLEEVES];

// ── 젓기와 내주기 ──

const BOWL = symmetric([8.4, 41.6], [7.6, 45.4], [4, 48.6]);
const BOWL_ELBOW: Point = [12.8, 36.8];
/** 한 손은 볼을 안고 다른 손은 거품기를 쥔다. lean은 거품기가 기운 쪽 */
const stirring =
  (lean: -1 | 1): Layer =>
  (p) => {
    const whiskX = 3 + lean * 2;
    p.stroke(tone('silver', 0), [CX + 1 - lean * 2, 43], [CX + whiskX, 36]);
    p.stroke(tone('silver', 3), [CX + 2 - lean * 2, 43], [CX + whiskX + 1, 36]);
    p.cel(BOWL, 'sage', { line: 1, shade: shadeOf(BOWL, 2) });
    p.fill(box(CX - 6, 43, 12, 1), tone('gold', 4));
    p.fill(box(CX - 5, 44, 8, 1), tone('gold', 3));
    drawForearm(p, [-12.8, 37.4], [-8, 45]);
    drawForearm(p, [12.8, 38], [whiskX + 1, 36.6]);
  };

const SERVING_ELBOW: Point = [14.4, 34];
const servingArm: Layer = (p) => {
  drawForearm(p, [15.4, 33], [17.5, 22.5]);
  p.cel(box(CX + 10, 17, 14, 3, 1), 'silver', { base: 4, line: 1 });
  p.cel(box(CX + 12, 10, 10, 8, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX + 13, 14, 8, 2), tone('gold', 3));
  p.fill(box(CX + 13, 15, 8, 1), tone('gold', 2));
  p.stamp(['..G.', '.RR.', 'RRRR'], CX + 15, 7, { ...MINI_COLORS, G: tone('leaf', 1) });
};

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
  lowered(1, ...bothSides(armDown), torso, ...SLEEVES),
  lowered(5, headWith(GLOOMY)),
];

// ── 째려보기 ──

/** 팔꿈치를 벌리고 두 주먹을 허리에 얹는다 */
const AKIMBO_ELBOW: Point = [14.6, 36.4];
const handOnHip =
  (side: -1 | 1): Layer =>
  (p) =>
    drawForearm(p, [15.4 * side, 38], [9.4 * side, 43]);
/** 무서운 손님도 움찔하게 만드는 눈빛 */
const SPARKS: Layer = (p) => {
  const bolt = ['gg...', '.gg..', 'gggg.', '..gg.', '...gg'];
  p.stamp(bolt, 0, 15, MINI_COLORS);
  p.stamp(
    bolt.map((row) => [...row].reverse().join('')),
    CANVAS.width - 5,
    15,
    MINI_COLORS,
  );
};

const RAISED_ELBOW: Point = [14, 32.4];
/** 번쩍 든 팔. 엄지만 머리 쪽으로 벌려 손바닥을 편 것처럼 보이게 한다 */
const raisedArm =
  (side: -1 | 1): Layer =>
  (p) => {
    p.cel(strand([16.6 * side, 20.6, 1.5], [18 * side, 22, 1.5]), 'skin', { line: 1 });
    drawForearm(p, [15.4 * side, 31.6], [19.5 * side, 20.5]);
  };

// ── 선수 시절 ──

const fighterBody: Layer = (p) => {
  const chest = symmetric([5, 29], [12, 31.6], [12, 37], [8.6, 44], [5, 45]);
  p.cel(chest, 'skin', { line: 1, shade: shadeOf(chest, 1.6) });
  const muscle = tone('skin', 2);
  p.fill(union(box(CX - 7, 37, 5, 1), box(CX + 2, 37, 5, 1), box(CX, 38, 1, 5)), muscle);
  const shorts = symmetric([8.6, 42], [10.6, 50], [3, 51]);
  p.cel(shorts, 'red', { base: 2, line: 1, shade: union(shadeOf(shorts, 2), box(CX, 46, 1, 5)) });
  p.fill(box(CX - 8, 42, 16, 2), tone('gold', 3));
  p.fill(box(CX - 8, 44, 16, 1), tone('gold', 1));
};
/** 팔꿈치는 옆구리로 내리고 두 주먹만 턱 아래로 든다 */
const guard =
  (side: -1 | 1): Layer =>
  (p) => {
    const upperArm = strand([11 * side, 34, 3], [14 * side, 40, 2.8], [14 * side, 42, 2.6]);
    p.cel(upperArm, 'skin', { line: 1, shade: shadeOf(upperArm, 1) });
    p.cel(strand([13.6 * side, 42, 2.4], [11 * side, 39, 2.4]), 'skin', { line: 1 });
    p.cel(strand([11.6 * side, 39.6, 2.6], [10.6 * side, 38.4, 2.6]), 'cream', {
      base: 4,
      line: 1,
    });
    const fist = strand([8.8 * side, 32.6, 4], [9.6 * side, 35.6, 4.2]);
    p.cel(fist, 'red', {
      base: 2,
      line: 1,
      shade: shadeOf(fist, 1.6),
      light: ellipse(CX + 8.6 * side - 1, 32, 1.4, 1.2),
    });
  };

// ── 입원 ──

const gown: Layer = (p) => {
  p.cel(symmetric([5, 29], [12, 31.4], [15, 40], [12, 46]), 'cream', { base: 4, line: 1 });
  for (const x of [-10, -6, 5, 9]) p.fill(box(CX + x, 33, 1, 12), tone('sage', 3));
  p.stamp(['ssssss', '.ssss.', '..ss..'], CX - 3, 30, { s: tone('skin', 2) });
};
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

const POSES: Readonly<Record<MinguPose, MiniLayers>> = {
  stand: stand(...DRESSED, headWith(FIRM)),
  'stir-1': stand(LEGS, torso, stirring(-1), ...sleevesTo(BOWL_ELBOW), headWith(FIRM)),
  'stir-2': stand(LEGS, torso, stirring(1), ...sleevesTo(BOWL_ELBOW), headWith(FIRM)),
  serve: stand(
    LEGS,
    armDown(-1),
    torso,
    servingArm,
    sleeve(-1),
    sleeve(1, SERVING_ELBOW),
    headWith(PROUD),
  ),
  sulk: stand(...SLUMPED, GLOOM_CLOUD),
  glare: {
    body: [LEGS, torso, ...bothSides(handOnHip), ...sleevesTo(AKIMBO_ELBOW), headWith(GLARING)],
    around: [SHADOW, SPARKS],
  },
  fighter: stand(
    feet(CANVAS, { apart: 2, height: 8 }, 'skin', 'red'),
    fighterBody,
    ...bothSides(guard),
    headWith(FIRM),
  ),
  lying: { body: [headWith(GLOOMY), NOSE_PLASTER, bedFoot(CANVAS, 28), legCast] },
  patient: { body: [gown, headWith(FIRM), NOSE_PLASTER, bedFoot(CANVAS, 36), legCast] },
  sad: stand(...SLUMPED),
  surprised: stand(
    LEGS,
    ...bothSides(raisedArm),
    torso,
    ...sleevesTo(RAISED_ELBOW),
    headWith(SHOCKED),
  ),
  fallen: { body: [fallen], around: [impactStars] },
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  drawMini(`mingu-${pose}`, CANVAS, POSES[pose]),
);
