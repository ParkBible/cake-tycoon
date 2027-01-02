import { SAEMI_POSES, type SaemiPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { SAEMI_BUILD as BUILD } from '../figure.ts';
import { frontArm, frontArms, frontLegs, hanging } from '../front.ts';
import { hairOn } from '../hair.ts';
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
const { shape, symmetric, stampMirrored } = centeredOn(CX);
const { drawLockPair, drawParting } = hairOn(CX);

export const backHair: Layer = (p) => {
  p.cel(symmetric([8, 6], [12, 13], [12, 26], [11, 38], [6, 41]), HAIR, { base: 1, line: 1 });
  drawLockPair(
    p,
    [
      [9, 26, 3],
      [10, 34, 3],
      [11, 39, 2],
      [10, 42, 0.6],
    ],
    { hair: HAIR, base: 2 },
  );
  drawLockPair(
    p,
    [
      [10, 14, 3],
      [12, 22, 3],
      [14, 29, 3.2],
      [13, 35, 3],
      [16, 39, 1.6],
      [17.5, 37.5, 0.6],
    ],
    {
      hair: HAIR,
      base: 2,
    },
  );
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
const claspedArms: readonly Layer[] = [
  ...frontArms(CANVAS, BUILD, { hand: [1.2, 32], toward: [1, 1] }, ARM),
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
  [9.8, 12.6],
  [8, 15.4],
  [5, 16],
  [3, 13.4],
  [0, 16],
  [-2.4, 11],
  [-5, 15.4],
  [-8, 15.4],
  [-9.8, 12.6],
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
      [11.5, 22, 2.2],
      [10, 28, 2.2],
      [11.5, 34, 0.6],
    ],
    {
      hair: HAIR,
      isShiny: true,
      shadeWidth: 1,
    },
  );
  p.cel(FRINGE, HAIR, { line: 1, shade: box(CX + 10, 7, 4, 16) });
  p.tint(both(FRINGE, without(DOME, shifted(DOME, 0, 2))), 1);
  drawParting(p, HAIR, [-2, 12], [-2, 9], [0, 4]);
  drawParting(p, HAIR, [4, 14], [4, 11], [3, 7]);
  drawParting(p, HAIR, [-7, 14], [-7, 11], [-6, 7]);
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
  laugh: [...claspedArms, face, openSmile, frontHair, HAPPY_EYES],
};

export const SAEMI: readonly SpriteSource[] = SAEMI_POSES.map((pose) =>
  drawMini(`saemi-${pose}`, CANVAS, {
    body: [backHair, LEGS, dressWith(), ...POSES[pose]],
    around: AROUND,
  }),
);
