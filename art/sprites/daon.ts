import { DAON_POSES, type DaonPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { box, ellipse, shifted, without } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
  feet,
  groundShadow,
  lowered,
  type Layer,
  type MiniCanvas,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 다온: 새싹처럼 묶은 단발머리 아이. 병실에서는 환자복, 엔딩에서는 노란 원피스를 입는다.

const CANVAS: MiniCanvas = { width: 48, height: 48, centerX: 24, groundY: 46 };
const CX = CANVAS.centerX;
const { shape, symmetric, pair, stampMirrored } = centeredOn(CX);

const backHair: Layer = (p) =>
  void p.cel(symmetric([8, 12], [12, 20], [12, 31], [6, 32]), 'choco', { base: 2 });

const dress: Layer = (p) => {
  for (const arm of pair(shape([-5, 32], [-9, 35], [-9, 39], [-6, 39]))) {
    p.cel(arm, 'skin', { line: 1 });
  }
  p.cel(symmetric([3, 31], [7, 33], [6, 36], [9, 42], [4, 43]), 'gold');
  p.stamp(['cc..cc', '.chhc.'], CX - 3, 32, MINI_COLORS);
};
const gown: Layer = (p) => {
  p.cel(symmetric([3, 31], [9, 33], [11, 42], [6, 44]), 'cream', { base: 4, line: 1 });
  for (const x of [-7, -4, 3, 6]) p.fill(box(CX + x, 34, 1, 9), tone('sage', 3));
};

const head: Layer = (p) => {
  p.cel(symmetric([8, 14], [11, 21], [10, 28], [5, 32]), 'skin', { line: 1 });
  p.cel(
    shape([0, 9], [-3, 6], [-7, 4], [-5, 2], [-1, 4], [1, 1], [3, 4], [7, 3], [5, 7], [2, 9]),
    'choco',
  );
  const shine = ellipse(CX, 21, 10, 8);
  p.cel(
    shape(
      [0, 8],
      [8, 9],
      [13, 17],
      [13, 29],
      [10, 29],
      [10, 21],
      [4, 22],
      [-4, 22],
      [-10, 21],
      [-10, 29],
      [-13, 29],
      [-13, 17],
      [-8, 9],
    ),
    'choco',
    { light: without(shine, shifted(shine, 0, 2)) },
  );
  p.cel(box(CX - 2, 7, 4, 3), 'gold', { line: 1 });
  stampMirrored(p, ['K', 'K', 'K'], { apart: 3, top: 23 }, MINI_COLORS);
  stampMirrored(p, ['rr'], { apart: 5, top: 27 }, MINI_COLORS);
  p.stamp(['q..q', '.qq.'], CX - 2, 28, MINI_COLORS);
};

/** 침대에 앉으면 이불 위로 어깨까지 보일 만큼 올라온다 */
const SITTING_RISE = 1;
/** 침대는 바닥 그림자 없이 도화지 맨 아래까지 내려온다 */
const BED: MiniCanvas = { ...CANVAS, groundY: CANVAS.height };

const POSES: Readonly<Record<DaonPose, readonly Layer[]>> = {
  patient: [lowered(-SITTING_RISE, backHair, gown, head), bedFoot(BED, 34)],
  dress: [
    backHair,
    feet(CANVAS, { apart: 1, height: 5 }, 'skin', 'red'),
    dress,
    head,
    groundShadow(CANVAS, 22),
  ],
};

export const DAON: readonly SpriteSource[] = DAON_POSES.map((pose) =>
  drawMini(`daon-${pose}`, CANVAS, POSES[pose]),
);
