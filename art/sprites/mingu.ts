import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { box, ellipse, union } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
  feet,
  groundShadow,
  lowered,
  stamped,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 민구: 덩치 큰 전직 격투기 선수. 새미보다 키가 크고 어깨가 넓다.
// 삐죽한 짧은 머리, 굵은 눈썹, 볼의 흉터, 남색 티셔츠 위에 분홍 앞치마.
// 자세가 바뀌어도 발이 제자리에 있게 그림 크기는 모두 같다.

const CANVAS: MiniCanvas = { width: 48, height: 56, centerX: 24, groundY: 54 };
const CX = CANVAS.centerX;
const { shape, symmetric, pair, stampMirrored } = centeredOn(CX);

// ── 머리 ──

const head: Layer = (p) => {
  p.cel(symmetric([9, 7], [13, 16], [12, 25], [7, 30]), 'skin', { line: 1 });
  for (const ear of pair(ellipse(CX - 13, 20, 2, 3))) p.cel(ear, 'skin', { line: 1 });
  // 귀와 볼 사이의 선을 지워 한 덩어리로 잇는다
  p.fill(box(CX - 13, 19, 26, 2), tone('skin', 3));
  p.cel(
    shape(
      [-13, 18],
      [-14, 10],
      [-11, 5],
      [-7, 3],
      [-4, 4],
      [0, 1],
      [4, 4],
      [8, 2],
      [11, 5],
      [14, 10],
      [13, 18],
      [10, 13],
      [5, 14],
      [0, 12],
      [-5, 14],
      [-10, 13],
    ),
    'night',
    { base: 2 },
  );
  p.stamp(['.R', 'R.'], CX + 8, 22, MINI_COLORS);
};

interface Face {
  readonly brows: readonly string[];
  readonly eyes: readonly string[];
  readonly mouth: readonly string[];
}

/** 굵은 눈썹에 꾹 다문 입. 평소 얼굴이다 */
const FIRM: Face = { brows: ['KKK'], eyes: ['.K', '.K', '.K'], mouth: ['.qq.'] };
const PROUD: Face = { brows: ['KKK'], eyes: ['....', '.KK.', 'K..K'], mouth: ['q..q', '.qq.'] };
/** 눈썹 안쪽이 올라가고 눈을 감는다 */
const GLOOMY: Face = {
  brows: ['..KK', 'KK..'],
  eyes: ['...', '...', 'KKK'],
  mouth: ['.qq.', 'q..q'],
};
const SHOCKED: Face = {
  brows: ['.KKK', '....'],
  eyes: ['KKKK', 'KccK', 'KcKK', 'KKKK'],
  mouth: ['.qq.', 'qRRq', 'qRRq', '.qq.'],
};

const face =
  ({ brows, eyes, mouth }: Face): Layer =>
  (p) => {
    stampMirrored(p, brows, { apart: 3, top: 18 - brows.length }, MINI_COLORS);
    stampMirrored(p, eyes, { apart: 3, top: 19 }, MINI_COLORS);
    stampMirrored(p, ['rr'], { apart: 7, top: 24 }, MINI_COLORS);
    p.stamp(mouth, CX - 2, 26, MINI_COLORS);
  };

const headWith = (look: Face): Layer => lowered(0, head, face(look));

// ── 몸 ──

const LEGS = feet(CANVAS, { apart: 2, height: 8 }, 'night', 'choco');

const armsDown: Layer = (p) => {
  for (const arm of pair(shape([-11, 31], [-15, 34], [-16, 43], [-13, 45], [-10, 42]))) {
    p.cel(arm, 'skin', { line: 1 });
  }
};
const torso: Layer = (p) => {
  p.cel(symmetric([5, 28], [12, 30], [15, 35], [12, 37], [10, 48], [5, 49]), 'navy');
  p.fill(box(CX - 4, 30, 8, 2), tone('skin', 2));
  for (const strap of pair(box(CX - 7, 30, 3, 6))) p.fill(strap, tone('rose', 3));
  p.cel(symmetric([7, 34], [8, 39], [9, 48], [5, 49]), 'rose', { line: 1 });
  p.stamp(['h.h', 'hhh', '.h.'], CX - 1, 38, MINI_COLORS);
};
const SHADOW = groundShadow(CANVAS, 28);
const STANDING_BODY: readonly Layer[] = [LEGS, armsDown, torso];

// ── 젓기와 내주기 ──

/** 두 손으로 잡은 볼과 거품기. lean은 거품기가 기운 쪽 */
const stirring =
  (lean: -1 | 1): Layer =>
  (p) => {
    p.stroke(tone('silver', 0), [CX + lean, 40], [CX + lean * 4, 32]);
    p.stroke(tone('silver', 2), [CX + lean + 1, 40], [CX + lean * 4 + 1, 32]);
    p.cel(symmetric([9, 38], [8, 43], [4, 46]), 'sage', { base: 4 });
    p.fill(box(CX - 7, 39, 14, 1), tone('gold', 4));
    for (const arm of pair(shape([-13, 34], [-16, 38], [-12, 43], [-8, 43], [-8, 40], [-11, 37]))) {
      p.cel(arm, 'skin', { line: 1 });
    }
  };

const servingArm: Layer = (p) => {
  p.cel(shape([11, 34], [17, 33], [19, 24], [18, 18], [14, 18], [14, 27], [11, 30]), 'skin', {
    line: 1,
  });
  p.cel(box(CX + 10, 15, 13, 3, 1), 'silver', { base: 4, line: 1 });
  p.cel(box(CX + 12, 9, 9, 7, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX + 13, 13, 7, 1), tone('gold', 3));
  p.stamp(['.R.', 'RRR'], CX + 15, 7, MINI_COLORS);
};
const leftArmDown: Layer = (p) => {
  p.cel(shape([-11, 31], [-15, 34], [-16, 43], [-13, 45], [-10, 42]), 'skin', { line: 1 });
};

// ── 시무룩, 놀람 ──

const GLOOM_CLOUD: Layer = (p) => {
  const puffs = union(
    ellipse(CX - 5, 3, 5, 2.6),
    ellipse(CX + 1, 2.5, 5, 2.5),
    ellipse(CX + 7, 3.5, 4, 2),
  );
  p.cel(puffs, 'silver', { base: 2, line: 1 });
};
/** 어깨와 고개가 처진 몸 */
const SLUMPED: readonly Layer[] = [LEGS, lowered(1, armsDown, torso), lowered(5, headWith(GLOOMY))];

const raisedArms: Layer = (p) => {
  for (const arm of pair(
    shape([-11, 34], [-17, 33], [-20, 24], [-21, 17], [-17, 15], [-15, 22], [-13, 29]),
  )) {
    p.cel(arm, 'skin', { line: 1 });
  }
};

// ── 선수 시절 ──

const fighterBody: Layer = (p) => {
  p.cel(symmetric([5, 28], [13, 31], [14, 37], [9, 44], [5, 45]), 'skin', { line: 1 });
  p.stroke(tone('skin', 2), [CX - 5, 36], [CX - 1, 36], [CX - 1, 41]);
  p.stroke(tone('skin', 2), [CX + 5, 36], [CX, 36]);
  p.cel(symmetric([9, 41], [10, 49], [3, 50]), 'red');
  p.fill(box(CX - 8, 42, 16, 2), tone('gold', 3));
};
const gloves: Layer = (p) => {
  for (const glove of pair(ellipse(CX - 16, 37, 5.5, 5.5))) {
    p.cel(glove, 'red', { light: ellipse(CX - 18, 35, 2, 1.6) });
  }
  for (const cuff of pair(box(CX - 19, 41, 7, 3, 1))) p.cel(cuff, 'cream', { base: 4, line: 1 });
};

// ── 입원 ──

const gown: Layer = (p) => {
  p.cel(symmetric([5, 28], [13, 31], [15, 40], [12, 46]), 'cream', { base: 4, line: 1 });
  for (const x of [-10, -6, 5, 9]) p.fill(box(CX + x, 32, 1, 12), tone('sage', 3));
};
const nosePlaster = stamped(['cccc', 'cCCc'], CX - 2, 23);
/** 이불 밖으로 나온 깁스한 발 */
const legCast: Layer = (p) => {
  p.cel(box(CX + 5, 37, 12, 11, 5), 'cream', { base: 4, line: 1 });
  p.fill(box(CX + 9, 40, 4, 1), tone('skin', 2));
};

// ── 넘어짐 (엔딩). 의자째로 탁자 뒤로 넘어가서 두 발과 의자만 보인다 ──

const fallen: Layer = (p) => {
  p.cel(symmetric([14, 47], [15, 55], [4, 55]), 'gold');
  p.cel(symmetric([10, 41], [13, 49], [4, 50]), 'rose');
  for (const leg of pair(shape([-4, 45], [-10, 44], [-12, 32], [-7, 31], [-4, 38]))) {
    p.cel(leg, 'night');
  }
  for (const shoe of pair(shape([-6, 33], [-14, 33], [-16, 28], [-13, 25], [-6, 28]))) {
    p.cel(shoe, 'choco');
  }
  p.stamp(['..g..', '..g..', 'ggcgg', '..g..', '..g..'], 1, 20, MINI_COLORS);
  p.stamp(['.g.', 'gcg', '.g.'], 43, 16, MINI_COLORS);
};

// ── 자세 ──

const POSES: Readonly<Record<MinguPose, readonly Layer[]>> = {
  stand: [...STANDING_BODY, headWith(FIRM), SHADOW],
  'stir-1': [LEGS, torso, stirring(-1), headWith(FIRM), SHADOW],
  'stir-2': [LEGS, torso, stirring(1), headWith(FIRM), SHADOW],
  serve: [LEGS, leftArmDown, torso, headWith(PROUD), servingArm, SHADOW],
  sulk: [...SLUMPED, GLOOM_CLOUD, SHADOW],
  fighter: [
    feet(CANVAS, { apart: 2, height: 8 }, 'skin', 'red'),
    fighterBody,
    gloves,
    headWith(FIRM),
    SHADOW,
  ],
  lying: [headWith(GLOOMY), nosePlaster, bedFoot(CANVAS, 28), legCast],
  patient: [gown, headWith(FIRM), nosePlaster, bedFoot(CANVAS, 36), legCast],
  sad: [...SLUMPED, SHADOW],
  surprised: [LEGS, raisedArms, torso, headWith(SHOCKED), SHADOW],
  fallen: [fallen],
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  drawMini(`mingu-${pose}`, CANVAS, POSES[pose]),
);
