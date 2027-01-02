import { DAON_POSES, type DaonPose } from '../../src/data/people.ts';
import { centeredOn } from '../centered.ts';
import { DAON_BUILD as BUILD, topOn } from '../figure.ts';
import { frontArms, frontLegs } from '../front.ts';
import { hairOn, overDome, shadeOf } from '../hair.ts';
import { both, box, ellipse, shifted, union, without } from '../mask.ts';
import {
  MINI_COLORS,
  bedFoot,
  drawMini,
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

// 다온: 새싹처럼 묶은 단발머리 아이. 병실에서는 환자복, 엔딩에서는 노란 원피스를 입는다.

const CANVAS: MiniCanvas = { width: 48, height: 48, centerX: 24, groundY: 46 };
const CX = CANVAS.centerX;
const HAIR = 'choco';
const { shape, symmetric, stampMirrored } = centeredOn(CX);
const { comb, drawLock, drawLockPair, drawParting } = hairOn(CX);

const backHair: Layer = (p) => {
  p.cel(symmetric([8, 14], [12, 21], [12, 31], [6, 33]), HAIR, { base: 1, line: 1 });
};

const DRESS: readonly Layer[] = [
  (p) => {
    const cloth = symmetric(
      [2.4, BUILD.neckY],
      [4.6, 34],
      [4.2, 37],
      [7.6, 40.2],
      [7.4, 41.4],
      [3.6, 41.8],
    );
    p.cel(cloth, 'gold', {
      line: 1,
      shade: union(shadeOf(cloth, 1.4), box(CX - 3, 39, 1, 3), box(CX + 2, 39, 1, 3)),
    });
  },
  ...frontArms(CANVAS, BUILD, { hand: [6, 38.4] }, { sleeve: 'gold', sleeveLength: 0.36 }),
  stamped(['ccc..ccc', '.cchhcc.', '..h..h..'], CX - 4, 32),
];
/** 환자복은 이불 위로 깃 언저리만 보인다 */
const gown: Layer = (p) => {
  topOn(BUILD, 'cream', 4)(p);
  p.stamp(['ssss', '.ss.'], CX - 2, 32, { s: tone('skin', 2) });
};

const FRINGE = shape(
  [0, 9],
  [7, 10],
  [11.5, 15],
  [13, 22],
  [12.6, 30],
  [10.5, 32.6],
  [9.8, 27],
  [9.6, 22],
  [7.5, 24.4],
  [4, 23.4],
  [2, 25],
  [-1, 24],
  [-3, 25],
  [-7, 24.6],
  [-9.6, 22],
  [-9.8, 27],
  [-10.5, 32.6],
  [-12.6, 30],
  [-13, 22],
  [-11.5, 15],
  [-7, 10],
);
const DOME = ellipse(CX, 24, 11.5, 10.6);
const face: Layer = (p) => {
  p.cel(symmetric([8, 16], [10, 21], [10, 27], [8, 31], [4, 33], [0, 33.4]), 'skin', {
    line: 1,
    shade: box(0, 0, CANVAS.width, 24),
  });
  stampMirrored(p, ['rr'], { apart: 6, top: 29 }, MINI_COLORS);
  p.stamp(['q..q', '.qq.'], CX - 2, 29, MINI_COLORS);
};
const EYES = miniEyes(CANVAS, {
  rows: ['.KK.', 'KKKK', 'KPPK', 'KPPK', '.ml.'],
  apart: 3,
  top: 25,
  shine: { left: -6, right: 4, y: 2 },
});
const frontHair: Layer = (p) => {
  drawLock(
    p,
    [
      [0, 9, 1.6],
      [-4, 5, 2],
      [-7, 3.6, 1.2],
      [-9, 4.4, 0.5],
    ],
    { hair: HAIR, shadeWidth: 1 },
  );
  drawLock(
    p,
    [
      [0, 9, 1.6],
      [4, 5, 2],
      [7, 3, 1.2],
      [9, 3.4, 0.5],
    ],
    { hair: HAIR, shadeWidth: 1 },
  );
  drawLock(
    p,
    [
      [0, 9, 1.6],
      [0.6, 4, 1.8],
      [-0.4, 1.4, 0.8],
    ],
    { hair: HAIR, shadeWidth: 1 },
  );
  p.cel(FRINGE, HAIR, { line: 1, shade: box(CX + 10, 15, 4, 18) });
  p.tint(both(FRINGE, without(DOME, shifted(DOME, 0, 2))), 1);
  drawParting(p, HAIR, [-2, 23], [-2, 19], [-1, 15]);
  drawParting(p, HAIR, [4, 22], [4, 19], [3, 15]);
  drawParting(p, HAIR, [-7, 23], [-7, 19], [-6, 16]);
  comb(p, HAIR, {
    dark: [-10, -5, 1, 7, 11].map((x) => overDome([0, 11], [x, 24], 0.55)),
    light: [-8, -3, 2, 6, 9].map((x) => overDome([0, 11], [x, 24], 0.5, 0.85)),
  });
  p.cel(box(CX - 3, 8, 6, 3, 1), 'gold', { line: 1 });
};
const HEAD: readonly Layer[] = [face, frontHair, EYES];
const SHORT_LOCKS: Layer = (p) =>
  drawLockPair(
    p,
    [
      [10, 26, 2.6],
      [10.6, 31, 2.4],
      [9, 34, 0.6],
    ],
    { hair: HAIR, base: 2, shadeWidth: 1 },
  );

/** 침대는 바닥 그림자 없이 도화지 맨 아래까지 내려온다 */
const BED: MiniCanvas = { ...CANVAS, groundY: CANVAS.height };

const POSES: Readonly<Record<DaonPose, MiniLayers>> = {
  patient: { body: [lowered(1, backHair, gown, SHORT_LOCKS, ...HEAD), bedFoot(BED, 34)] },
  dress: {
    body: [
      backHair,
      frontLegs(CANVAS, BUILD, { leg: 'skin', shoe: 'red' }),
      ...DRESS,
      SHORT_LOCKS,
      ...HEAD,
    ],
    around: [groundShadow(CANVAS, 22)],
  },
};

export const DAON: readonly SpriteSource[] = DAON_POSES.map((pose) =>
  drawMini(`daon-${pose}`, CANVAS, POSES[pose]),
);
