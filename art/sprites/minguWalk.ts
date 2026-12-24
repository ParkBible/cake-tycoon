import { ALLEY_POSES, type AlleyPose } from '../../src/data/alley/cast.ts';
import { centeredOn } from '../centered.ts';
import { shadeOf } from '../hair.ts';
import { box, union, type Point } from '../mask.ts';
import { MINI_COLORS, drawMini, type Layer } from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { TURN, mirroredX, risen, walkingArm, walkingLegs } from '../walk.ts';
import { CANVAS, FIRM, SHADOW, headWith } from './mingu.ts';

// 골목을 걷는 민구. 앞치마 차림 그대로 몸만 옆으로 조금 튼다.

const CX = CANVAS.centerX;
const { symmetric, shape } = centeredOn(CX);

export const torso: Layer = (p) => {
  const shirt = symmetric([4.6, 29], [9.6, 31], [9.8, 40], [9, 48], [4, 49]);
  p.cel(shirt, 'navy', { line: 1, shade: shadeOf(shirt, 2) });
  p.stamp(['ssssss', '.ssss.'], CX - 2, 30, { s: tone('skin', 2) });
  // 등 뒤에서 묶은 앞치마 끈
  p.fill(box(CX - 9, 41, 7, 1), tone('rose', 2));
  const apron = shape([-1, 35], [8, 35], [10, 41], [10.6, 48], [-5, 49], [-4, 41]);
  for (const x of [-2, 6]) p.fill(box(CX + x, 30, 2, 7), tone('rose', 3));
  p.cel(apron, 'rose', { line: 1, shade: union(shadeOf(apron, 1.4), box(CX - 1, 45, 1, 4)) });
  // 어깨끈과 가슴께의 프릴
  p.stamp(['c', 'cC', 'c', 'cC', 'c'], CX - 3, 31, MINI_COLORS);
  p.stamp(['.c', 'cC', '.c', 'cC', '.c'], CX + 7, 31, MINI_COLORS);
  p.stamp(['cCcCcCcCcC'], CX - 1, 35, MINI_COLORS);
  p.fill(box(CX - 4, 42, 13, 1), tone('cream', 4));
  p.stamp(['h.h', 'hhh', '.h.'], CX + 2, 37, MINI_COLORS);
};
export const ARM = {
  radius: 2.8,
  sleeve: 'navy',
  sleeveLength: 0.4,
  wrist: 'cream',
} as const;
export const SHOULDER: Point = [8.4, 33];
const HAND: Point = [9.4, 43];
export const LEGS = { hipY: 46, radius: 3, leg: 'night', shoe: 'choco' } as const;

const drawWalk = (pose: AlleyPose): SpriteSource =>
  drawMini(`alley-mingu-${pose}`, CANVAS, {
    body: [
      risen(pose, walkingArm(CANVAS, pose, 'far', { ...ARM, shoulder: SHOULDER, hand: HAND })),
      walkingLegs(CANVAS, pose, LEGS),
      risen(
        pose,
        torso,
        walkingArm(CANVAS, pose, 'near', {
          ...ARM,
          shoulder: mirroredX(SHOULDER),
          hand: mirroredX(HAND),
        }),
        headWith(FIRM, TURN),
      ),
    ],
    around: [SHADOW],
  });

export const MINGU_WALKS: readonly SpriteSource[] = ALLEY_POSES.map(drawWalk);
