import { SAEMI_POSES, type SaemiPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { SAEMI_BUILD as BUILD } from '../figure.ts';
import { frontArm, frontArms, frontLegs, hanging } from '../front.ts';
import { hairOn, onBothSides, overDome } from '../hair.ts';
import { both, box, ellipse, shifted, union, without } from '../mask.ts';
import {
  MINI_COLORS,
  drawMini,
  groundShadow,
  miniEyes,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 새미: 밝은 갈색 긴 물결 머리에 하트 머리핀, 연두색 카디건과 흰 원피스.

export const CANVAS: MiniCanvas = { width: 40, height: 48, centerX: 20, groundY: 46 };
const CX = CANVAS.centerX;
const HAIR = 'hazel';
const { shape, symmetric, stampMirrored, stroke } = centeredOn(CX);
const { comb, drawLockPair } = hairOn(CX);

/** 가닥으로 나누지 않고 한 덩어리로 물결치게 한다. 긴 머리는 가닥마다 선을 두르면 조각나 보인다 */
const BACK_HAIR = symmetric(
  [8, 5],
  [12, 12],
  [13, 20],
  [15, 26],
  [16, 31],
  [15.4, 35],
  [16.4, 38],
  [15.6, 40.6],
  [13, 41],
  [11.4, 42.4],
  [8, 42.4],
  [6, 41],
);
export const backHair: Layer = (p) => {
  p.cel(BACK_HAIR, HAIR, { base: 2, line: 1 });
  p.fill(both(BACK_HAIR, symmetric([8, 16], [10, 26], [10, 34], [10.6, 42])), tone(HAIR, 1));
  for (const side of [-1, 1]) {
    stroke(p, tone(HAIR, 1), [12.6 * side, 29], [12.4 * side, 34], [13.4 * side, 38]);
  }
  comb(p, HAIR, {
    light: onBothSides([
      [13, 22],
      [14, 28],
      [14, 34],
      [15, 38],
    ]),
  });
};

/** 카디건 안에 입은 원피스. turn은 깃이 옆으로 옮겨 간 거리 */
export const dressWith =
  (turn = 0): Layer =>
  (p) => {
    p.cel(
      symmetric(
        [3, BUILD.neckY],
        [5.4, 28.4],
        BUILD.waist,
        [BUILD.hip[0] + 1, BUILD.hip[1]],
        [8, 39.4],
        [4, 40.4],
      ),
      'cream',
      {
        base: 4,
        line: 1,
        shade: union(box(CX - 4, 37, 1, 4), box(CX + 1, 37, 1, 4), box(CX + 4, 36, 6, 5)),
      },
    );
    p.fill(box(CX - 4, 33, 9, 2), tone('rose', 2));
    p.stamp(['Ccc..ccC', '.CchhcC.', '..h..h..'], CX - 4 + turn, 27, MINI_COLORS);
  };

/** 카디건 소매 */
export const ARM = { sleeve: 'sage', sleeveLength: 0.64 } as const;
const DOWN = hanging(BUILD);
const ARMS_DOWN = frontArms(CANVAS, BUILD, DOWN, ARM);
/** 검지를 세운 팔. "여기 보세요" 하는 손짓 */
const pointingArm: Layer = (p) => {
  frontArm(CANVAS, BUILD, 1, { hand: [11.6, 27] }, ARM)(p);
  // 뒤에 있는 머리카락과 색이 비슷해서 손은 짙은 선으로 두른다
  p.stamp(['.oo..', 'oSo..', 'oSoo.', 'oSSSo', 'oSSSo', '.ccc.'], CX + 10, 22, {
    ...MINI_COLORS,
    o: tone('skin', 0),
  });
};
/** 가슴 앞에서 두 손을 모은다 */
const CLASPED_ARMS: readonly Layer[] = [
  ...frontArms(CANVAS, BUILD, { hand: [1.2, 32] }, ARM),
  (p) => {
    p.cel(ellipse(CX, 31.6, 2.4, 2.4), 'skin', { line: 1 });
    p.set(CX, 31, tone('skin', 1));
  },
];

const FACE = symmetric([8, 10], [10, 15], [10, 20], [8, 24.5], [4, 27], [0, 27.4]);
export const face: Layer = (p) => {
  p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, CANVAS.width, 15) });
  stampMirrored(p, ['rr'], { apart: 6, top: 22 }, MINI_COLORS);
};
const FRINGE = shape(
  [0, 1],
  [6, 2],
  [11, 6],
  [13, 12],
  [13, 19],
  [11.5, 23],
  [10.5, 19],
  [9.8, 14],
  [7, 15.6],
  [3, 15.4],
  [0, 13.6],
  [-2.4, 11.4],
  [-4.4, 14],
  [-7, 15.4],
  [-9.8, 14],
  [-10.5, 19],
  [-11.5, 23],
  [-13, 19],
  [-13, 12],
  [-11, 6],
  [-6, 2],
);
const DOME = ellipse(CX, 15.4, 11.5, 10.6);
export const frontHair: Layer = (p) => {
  drawLockPair(
    p,
    [
      [11, 14, 2.2],
      [11.4, 22, 2.2],
      [11, 28, 2],
      [12, 34, 0.6],
    ],
    { hair: HAIR, line: 2, shadeWidth: 1 },
  );
  p.cel(FRINGE, HAIR, { line: 2, shade: box(CX + 11, 7, 3, 16) });
  p.tint(both(FRINGE, without(DOME, shifted(DOME, 0, 2))), 1);
  stroke(p, tone(HAIR, 2), [-2, 11], [-2, 8], [0, 4]);
  comb(p, HAIR, {
    dark: [-10, -6, 3, 7, 10].map((x) => overDome([0, 3], [x, 15], 0.55)),
    light: [-8, -4, 5, 9].map((x) => overDome([0, 3], [x, 15], 0.5, 0.85)),
  });
  p.stamp(['h.h', 'hhh', '.h.'], CX + 6, 8, { h: tone('berry', 2) });
  p.set(CX + 6, 8, tone('rose', 3));
};

export const OPEN_EYES = miniEyes(CANVAS, {
  rows: ['.KK.', 'KKKK', 'KPPK', 'KPPK', '.ml.'],
  apart: 3,
  top: 17,
  shine: { left: -6, right: 4, y: 2 },
});
const HAPPY_EYES = miniEyes(CANVAS, { rows: ['.KK.', 'K..K'], apart: 3, top: 19 });
export const smile: Layer = (p) => void p.stamp(['q..q', '.qq.'], CX - 2, 22, MINI_COLORS);
const openSmile: Layer = (p) => void p.stamp(['qqqq', '.RR.'], CX - 2, 22, MINI_COLORS);

const LEGS = frontLegs(CANVAS, BUILD, { leg: 'skin', shoe: 'berry' });
export const AROUND = [groundShadow(CANVAS, 24)];

const POSES: Readonly<Record<SaemiPose, readonly Layer[]>> = {
  stand: [...ARMS_DOWN, face, smile, frontHair, OPEN_EYES],
  explain: [
    frontArm(CANVAS, BUILD, -1, DOWN, ARM),
    face,
    openSmile,
    frontHair,
    OPEN_EYES,
    pointingArm,
  ],
  laugh: [...CLASPED_ARMS, face, openSmile, frontHair, HAPPY_EYES],
};

export const SAEMI: readonly SpriteSource[] = SAEMI_POSES.map((pose) =>
  drawMini(`saemi-${pose}`, CANVAS, {
    body: [backHair, LEGS, dressWith(), ...POSES[pose]],
    around: AROUND,
  }),
);
