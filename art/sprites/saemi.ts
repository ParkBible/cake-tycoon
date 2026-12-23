import { SAEMI_POSES, type SaemiPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { hairOn, shadeOf } from '../hair.ts';
import { both, box, ellipse, shifted, union, without } from '../mask.ts';
import {
  MINI_COLORS,
  drawMini,
  feet,
  groundShadow,
  miniEyes,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 새미: 밝은 갈색 긴 물결 머리에 하트 머리핀, 연두색 카디건과 흰 원피스.

const CANVAS: MiniCanvas = { width: 40, height: 48, centerX: 20, groundY: 46 };
const CX = CANVAS.centerX;
const HAIR = 'hazel';
const { shape, symmetric, strand, stampMirrored } = centeredOn(CX);
const { drawLockPair, drawParting } = hairOn(CX);

const backHair: Layer = (p) => {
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

const dress: Layer = (p) => {
  p.cel(symmetric([3, 25], [5.5, 28], [5.5, 33], [8, 37], [10.5, 40.4], [5, 41.4]), 'cream', {
    base: 4,
    line: 1,
    shade: union(box(CX - 5, 37, 1, 4), box(CX, 37, 1, 4), box(CX + 5, 37, 6, 4)),
  });
  p.fill(box(CX - 5, 34, 10, 2), tone('rose', 2));
};

const LEFT_SLEEVE = strand([-6.5, 29, 2.6], [-8.5, 33, 2.6], [-7.5, 36.5, 2]);
const leftArm: Layer = (p) => {
  p.cel(ellipse(CX - 7.5, 38.4, 1.9, 1.9), 'skin', { line: 1 });
  p.cel(LEFT_SLEEVE, 'sage', { line: 1, shade: shadeOf(LEFT_SLEEVE, 1) });
};
const rightArm: Layer = (p) => {
  const sleeve = strand([6.5, 29, 2.6], [8.5, 33, 2.6], [7.5, 36.5, 2]);
  p.cel(ellipse(CX + 7.5, 38.4, 1.9, 1.9), 'skin', { line: 1 });
  p.cel(sleeve, 'sage', { line: 1, shade: shadeOf(sleeve, 1) });
};
/** 검지를 세운 팔. "여기 보세요" 하는 손짓 */
const pointingArm: Layer = (p) => {
  p.stamp(['.ss.', 'sSs.', 'sSs.', 'sSsS', 'sSSS', '.sss'], CX + 13, 18, MINI_COLORS);
  const sleeve = strand([6.5, 29, 2.6], [11, 30, 2.6], [15, 25.5, 2.2]);
  p.cel(sleeve, 'sage', { line: 1, shade: shadeOf(sleeve, 1) });
};
/** 가슴 앞에서 두 손을 모은다 */
const claspedArms: Layer = (p) => {
  for (const side of [-1, 1]) {
    const sleeve = strand([6.5 * side, 29, 2.6], [8 * side, 33, 2.5], [3.6 * side, 34.5, 2]);
    p.cel(sleeve, 'sage', { line: 1, shade: shadeOf(sleeve, 1) });
  }
  p.cel(ellipse(CX, 34, 2.5, 2.2), 'skin', { line: 1 });
};
const collar: Layer = (p) => {
  p.stamp(['Ccc..ccC', '.CchhcC.', '..h..h..'], CX - 4, 27, MINI_COLORS);
};

const FACE = symmetric([8, 10], [10, 15], [10, 20], [8, 24.5], [4, 27], [0, 27.4]);
const face: Layer = (p) => {
  p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, CANVAS.width, 17) });
  stampMirrored(p, ['rr'], { apart: 6, top: 23 }, MINI_COLORS);
};
const FRINGE = shape(
  [0, 1],
  [6, 2],
  [11, 6],
  [13, 12],
  [13, 19],
  [11.5, 23],
  [10.5, 19],
  [9.8, 15],
  [8, 18],
  [5, 18.6],
  [3, 16],
  [0, 18.6],
  [-2.4, 13.5],
  [-5, 18],
  [-8, 18],
  [-9.8, 15],
  [-10.5, 19],
  [-11.5, 23],
  [-13, 19],
  [-13, 12],
  [-11, 6],
  [-6, 2],
);
const DOME = ellipse(CX, 17, 11.5, 11);
const frontHair: Layer = (p) => {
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
  drawParting(p, HAIR, [-2, 14], [-2, 11], [0, 5]);
  drawParting(p, HAIR, [4, 17], [4, 13], [3, 9]);
  drawParting(p, HAIR, [-7, 17], [-7, 13], [-6, 9]);
  p.stamp(['h.h', 'hhh', '.h.'], CX + 6, 9, { h: tone('berry', 2) });
  p.set(CX + 6, 9, tone('rose', 3));
};

const OPEN_EYES = miniEyes(CANVAS, {
  rows: ['.KK.', 'KKKK', 'KPPK', 'KPPK', '.ml.'],
  apart: 3,
  top: 19,
  shine: { left: -6, right: 4, y: 2 },
});
const HAPPY_EYES = miniEyes(CANVAS, { rows: ['.KK.', 'K..K'], apart: 3, top: 20 });
const smile: Layer = (p) => void p.stamp(['q..q', '.qq.'], CX - 2, 23, MINI_COLORS);
const openSmile: Layer = (p) => void p.stamp(['qqqq', '.RR.'], CX - 2, 23, MINI_COLORS);

const FEET = feet(CANVAS, { apart: 1, height: 6 }, 'skin', 'berry');
const around = [groundShadow(CANVAS, 24)];

const POSES: Readonly<Record<SaemiPose, readonly Layer[]>> = {
  stand: [leftArm, rightArm, collar, face, smile, frontHair, OPEN_EYES],
  explain: [leftArm, collar, face, openSmile, frontHair, OPEN_EYES, pointingArm],
  laugh: [claspedArms, collar, face, openSmile, frontHair, HAPPY_EYES],
};

export const SAEMI: readonly SpriteSource[] = SAEMI_POSES.map((pose) =>
  drawMini(`saemi-${pose}`, CANVAS, { body: [backHair, FEET, dress, ...POSES[pose]], around }),
);
