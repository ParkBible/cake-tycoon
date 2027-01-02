import { ALLEY_POSES, type AlleyPose } from '../../src/data/alley/cast.ts';
import { centeredOn } from '../centered.ts';
import { MINGU_BUILD as BUILD, legTopOf, topOn } from '../figure.ts';
import { shadeOf } from '../hair.ts';
import { box, union } from '../mask.ts';
import { MINI_COLORS, drawMini, type Layer } from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { TURN, risen, walkingArm, walkingLegs } from '../walk.ts';
import { CANVAS, FIRM, SHADOW, headWith } from './mingu.ts';

// 골목을 걷는 민구. 앞치마 차림 그대로 몸만 옆으로 조금 튼다.

const CX = CANVAS.centerX;
const { shape } = centeredOn(CX);

export const torso: Layer = (p) => {
  topOn(BUILD, 'navy')(p);
  p.stamp(['ssssss', '.ssss.'], CX - 2, 30, { s: tone('skin', 2) });
  // 등 뒤에서 묶은 앞치마 끈
  p.fill(box(CX - 8, 40, 6, 1), tone('rose', 2));
  const apron = shape([-1, 35], [7.4, 35], [8.6, 40], [9.4, 46], [-4.4, 47], [-3, 40]);
  for (const x of [-2, 6]) p.fill(box(CX + x, 30, 2, 7), tone('rose', 3));
  p.cel(apron, 'rose', { line: 1, shade: union(shadeOf(apron, 1.4), box(CX - 1, 43, 1, 4)) });
  // 어깨끈과 가슴께의 프릴
  p.stamp(['c', 'cC', 'c', 'cC', 'c'], CX - 3, 31, MINI_COLORS);
  p.stamp(['.c', 'cC', '.c', 'cC', '.c'], CX + 7, 31, MINI_COLORS);
  p.stamp(['cCcCcCcCcC'], CX - 1, 35, MINI_COLORS);
  p.fill(box(CX - 3, 40, 12, 1), tone('cream', 4));
  p.stamp(['h.h', 'hhh', '.h.'], CX + 2, 36, MINI_COLORS);
};
export const ARM = {
  sleeve: 'navy',
  sleeveLength: 0.3,
  wrist: 'cream',
} as const;
export const LEGS = {
  hipY: legTopOf(BUILD),
  size: BUILD.leg,
  leg: 'night',
  shoe: 'choco',
} as const;

const drawWalk = (pose: AlleyPose): SpriteSource =>
  drawMini(`alley-mingu-${pose}`, CANVAS, {
    body: [
      risen(pose, walkingArm(CANVAS, pose, 'far', BUILD, ARM)),
      walkingLegs(CANVAS, pose, LEGS),
      risen(pose, torso, walkingArm(CANVAS, pose, 'near', BUILD, ARM), headWith(FIRM, TURN)),
    ],
    around: [SHADOW],
  });

export const MINGU_WALKS: readonly SpriteSource[] = ALLEY_POSES.map(drawWalk);
