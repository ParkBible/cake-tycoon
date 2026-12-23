import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { hairOn, shadeOf } from '../hair.ts';
import { box, ellipse, shifted, union, without, type StrandPoint } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
  feet,
  groundShadow,
  lowered,
  miniEyes,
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

const CANVAS: MiniCanvas = { width: 48, height: 56, centerX: 24, groundY: 54 };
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

interface Face {
  readonly brows: readonly string[];
  readonly eyes: Layer;
  readonly mouth: readonly string[];
}

const FIRM_BROW = ['KK...', '.KKKK', '...KK'];
/** 굵은 눈썹에 꾹 다문 입. 평소 얼굴이다 */
const FIRM: Face = {
  brows: FIRM_BROW,
  eyes: miniEyes(CANVAS, {
    rows: ['KKKK', 'KPPK', 'KPPK', '.mm.'],
    apart: 3,
    top: 21,
    shine: { left: -6, right: 4, y: 1 },
  }),
  mouth: ['qqqq'],
};
const PROUD: Face = {
  brows: ['.....', '.KKKK', 'KKK..'],
  eyes: miniEyes(CANVAS, { rows: ['.KK.', 'K..K'], apart: 3, top: 22 }),
  mouth: ['q..q', '.qq.'],
};
/** 눈썹 안쪽이 올라가고 눈을 감는다 */
const GLOOMY: Face = {
  brows: ['...KK', '.KKK.', 'KK...'],
  eyes: miniEyes(CANVAS, { rows: ['K..K', '.KK.'], apart: 3, top: 22 }),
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

const headWith =
  ({ brows, eyes, mouth }: Face): Layer =>
  (p) => {
    skull(p);
    stampMirrored(p, ['r'], { apart: 7, top: 26 }, MINI_COLORS);
    eyes(p);
    p.stamp(mouth, CX - 2, 27, MINI_COLORS);
    hair(p);
    stampMirrored(p, brows, { apart: 2, top: 18 }, MINI_COLORS);
  };

// ── 몸 ──

const LEGS = feet(CANVAS, { apart: 2, height: 9 }, 'night', 'choco');

const armDown =
  (side: -1 | 1): Layer =>
  (p) => {
    const arm = strand([13 * side, 37, 2.6], [14 * side, 42, 2.6], [13.6 * side, 46, 2.2]);
    p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 1) });
    p.cel(strand([13.8 * side, 42, 2.4], [13.8 * side, 43.6, 2.4]), 'cream', { base: 4, line: 1 });
  };
const sleeve =
  (side: -1 | 1): Layer =>
  (p) => {
    const mask = strand([10.4 * side, 33, 3], [13 * side, 36.6, 3]);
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
const SHADOW = groundShadow(CANVAS, 28);
const bothSides = (part: (side: -1 | 1) => Layer): readonly Layer[] => [part(-1), part(1)];
const DRESSED: readonly Layer[] = [LEGS, ...bothSides(armDown), torso, ...bothSides(sleeve)];

// ── 젓기와 내주기 ──

/** 두 손으로 잡은 볼과 거품기. lean은 거품기가 기운 쪽 */
const stirring =
  (lean: -1 | 1): Layer =>
  (p) => {
    p.stroke(tone('silver', 0), [CX + lean, 41], [CX + lean * 4, 34]);
    p.stroke(tone('silver', 3), [CX + lean + 1, 41], [CX + lean * 4 + 1, 34]);
    const bowl = symmetric([8.6, 39], [8, 43], [4, 46.4]);
    p.cel(bowl, 'sage', { line: 1, shade: shadeOf(bowl, 2) });
    p.fill(box(CX - 7, 40, 14, 1), tone('gold', 4));
    p.fill(box(CX - 6, 41, 9, 1), tone('gold', 3));
    for (const side of [-1, 1]) {
      const arm = strand([14 * side, 37.6, 2.4], [14 * side, 41.4, 2.4], [9 * side, 43, 2.2]);
      p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 1) });
      p.cel(strand([12.6 * side, 42.2, 2], [11.8 * side, 42.6, 2]), 'cream', { base: 4, line: 1 });
    }
  };

const servingArm: Layer = (p) => {
  const arm = strand([13, 35, 2.6], [17, 30, 2.6], [17, 21, 2.2]);
  p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 1) });
  p.cel(strand([17, 25.6, 2.4], [17, 24.4, 2.4]), 'cream', { base: 4, line: 1 });
  p.cel(box(CX + 10, 16, 14, 3, 1), 'silver', { base: 4, line: 1 });
  p.cel(box(CX + 12, 9, 10, 8, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX + 13, 13, 8, 2), tone('gold', 3));
  p.fill(box(CX + 13, 14, 8, 1), tone('gold', 2));
  p.stamp(['..G.', '.RR.', 'RRRR'], CX + 15, 6, { ...MINI_COLORS, G: tone('leaf', 1) });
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
  lowered(1, ...bothSides(armDown), torso, ...bothSides(sleeve)),
  lowered(5, headWith(GLOOMY)),
];

const raisedArm =
  (side: -1 | 1): Layer =>
  (p) => {
    const arm = strand([13 * side, 34, 2.6], [18 * side, 29, 2.6], [18.6 * side, 20, 2.4]);
    p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 1) });
    p.cel(strand([18.6 * side, 25, 2.4], [18.6 * side, 23.6, 2.4]), 'cream', { base: 4, line: 1 });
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
const glove =
  (side: -1 | 1): Layer =>
  (p) => {
    const arm = strand([13 * side, 35, 3], [16 * side, 42, 2.6]);
    p.cel(arm, 'skin', { line: 1 });
    p.cel(strand([16 * side, 42, 3], [16 * side, 43, 3]), 'cream', { base: 4, line: 1 });
    const fist = strand([15.6 * side, 35, 4.4], [15.8 * side, 38, 4.6]);
    p.cel(fist, 'red', {
      base: 2,
      line: 1,
      shade: shadeOf(fist, 2),
      light: ellipse(CX + 15.6 * side - 2, 34, 1.6, 1.6),
    });
  };

// ── 입원 ──

const gown: Layer = (p) => {
  p.cel(symmetric([5, 29], [12, 31.4], [15, 40], [12, 46]), 'cream', { base: 4, line: 1 });
  for (const x of [-10, -6, 5, 9]) p.fill(box(CX + x, 33, 1, 12), tone('sage', 3));
  p.stamp(['ssssss', '.ssss.', '..ss..'], CX - 3, 30, { s: tone('skin', 2) });
};
const nosePlaster = stamped(['cccc', 'cCCc'], CX - 2, 24);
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
  'stir-1': stand(LEGS, torso, stirring(-1), ...bothSides(sleeve), headWith(FIRM)),
  'stir-2': stand(LEGS, torso, stirring(1), ...bothSides(sleeve), headWith(FIRM)),
  serve: stand(LEGS, armDown(-1), torso, servingArm, ...bothSides(sleeve), headWith(PROUD)),
  sulk: stand(...SLUMPED, GLOOM_CLOUD),
  fighter: stand(
    feet(CANVAS, { apart: 2, height: 8 }, 'skin', 'red'),
    fighterBody,
    ...bothSides(glove),
    headWith(FIRM),
  ),
  lying: { body: [headWith(GLOOMY), nosePlaster, bedFoot(CANVAS, 28), legCast] },
  patient: { body: [gown, headWith(FIRM), nosePlaster, bedFoot(CANVAS, 36), legCast] },
  sad: stand(...SLUMPED),
  surprised: stand(LEGS, ...bothSides(raisedArm), torso, ...bothSides(sleeve), headWith(SHOCKED)),
  fallen: { body: [fallen], around: [impactStars] },
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  drawMini(`mingu-${pose}`, CANVAS, POSES[pose]),
);
