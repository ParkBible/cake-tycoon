import { SAEMI_POSES, type SaemiPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { ellipse, shifted, without } from '../mask.ts';
import { MINI_COLORS, drawMini, feet, groundShadow, type Layer, type MiniCanvas } from '../mini.ts';
import type { SpriteSource } from '../sprite.ts';

// 새미: 밝은 갈색 긴 물결 머리에 하트 머리핀, 연두색 카디건과 흰 원피스.

const CANVAS: MiniCanvas = { width: 40, height: 48, centerX: 20, groundY: 46 };
const CX = CANVAS.centerX;
const { shape, symmetric, pair, stampMirrored } = centeredOn(CX);

const backHair: Layer = (p) =>
  void p.cel(symmetric([7, 3], [12, 9], [13, 18], [13, 26], [15, 31], [13, 38], [8, 39]), 'hazel', {
    base: 2,
  });
const dress: Layer = (p) =>
  void p.cel(symmetric([3, 24], [6, 27], [7, 34], [10, 41], [5, 42]), 'cream', {
    base: 4,
    line: 1,
  });

const LEFT_ARM = shape([-3, 25], [-7, 26], [-10, 33], [-9, 37], [-5, 36], [-4, 30]);
const armsDown: Layer = (p) => {
  for (const arm of pair(LEFT_ARM)) p.cel(arm, 'sage');
};
/** 검지를 세운 팔. "여기 보세요" 하는 손짓 */
const pointingArm: Layer = (p) => {
  p.cel(LEFT_ARM, 'sage');
  p.stamp(['.s..', 'sSs.', 'sSs.', 'sSss', 'sSSs', 'sSSs'], CX + 13, 17, MINI_COLORS);
  p.cel(shape([3, 26], [7, 27], [12, 23], [17, 23], [16, 28], [9, 34], [5, 32]), 'sage');
};
/** 가슴 앞에서 두 손을 모은다 */
const claspedArms: Layer = (p) => {
  for (const arm of pair(
    shape([-3, 25], [-7, 26], [-10, 32], [-8, 35], [-2, 34], [-2, 31], [-5, 30]),
  )) {
    p.cel(arm, 'sage');
  }
  p.cel(ellipse(CX, 32.5, 3, 2.5), 'skin', { line: 1 });
};

const head: Layer = (p) => {
  p.cel(symmetric([8, 7], [11, 14], [10, 22], [5, 26]), 'skin', { line: 1 });
  for (const lock of pair(
    shape([-9, 12], [-13, 15], [-13, 26], [-12, 31], [-9, 30], [-9, 24], [-11, 20]),
  )) {
    p.cel(lock, 'hazel');
  }
  const shine = ellipse(CX, 15, 10, 9);
  p.cel(
    shape(
      [0, 1],
      [8, 3],
      [13, 10],
      [12, 18],
      [10, 13],
      [6, 16],
      [2, 13],
      [-3, 16],
      [-8, 15],
      [-10, 13],
      [-12, 18],
      [-13, 10],
      [-8, 3],
    ),
    'hazel',
    { light: without(shine, shifted(shine, 0, 2)) },
  );
  p.stamp(['h.h', 'hhh', '.h.'], CX + 7, 9, MINI_COLORS);
};

const face =
  (eyes: readonly string[], mouth: readonly string[]): Layer =>
  (p) => {
    stampMirrored(p, eyes, { apart: 2, top: 17 }, MINI_COLORS);
    stampMirrored(p, ['rr'], { apart: 5, top: 21 }, MINI_COLORS);
    p.stamp(mouth, CX - 2, 22, MINI_COLORS);
  };
const OPEN_EYE = ['.K.', '.K.', '.K.'];
const HAPPY_EYE = ['....', '.KK.', 'K..K'];

const FEET = feet(CANVAS, { apart: 1, height: 6 }, 'skin', 'berry');
const SHADOW = groundShadow(CANVAS, 24);

const POSES: Readonly<Record<SaemiPose, readonly Layer[]>> = {
  stand: [backHair, FEET, dress, armsDown, head, face(OPEN_EYE, ['q..q', '.qq.']), SHADOW],
  explain: [backHair, FEET, dress, head, pointingArm, face(OPEN_EYE, ['qqqq', '.RR.']), SHADOW],
  laugh: [backHair, FEET, dress, claspedArms, head, face(HAPPY_EYE, ['qqqq', '.RR.']), SHADOW],
};

export const SAEMI: readonly SpriteSource[] = SAEMI_POSES.map((pose) =>
  drawMini(`saemi-${pose}`, CANVAS, POSES[pose]),
);
