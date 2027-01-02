import { ALLEY_POSES, type AlleyPose } from '../../src/data/alley/cast.ts';
import { SAEMI_BUILD as BUILD, legTopOf } from '../figure.ts';
import { drawMini, movedBy } from '../mini.ts';
import type { SpriteSource } from '../sprite.ts';
import { TURN, risen, walkingArm, walkingLegs } from '../walk.ts';
import {
  ARM,
  AROUND,
  CANVAS,
  OPEN_EYES,
  backHair,
  dressWith,
  face,
  frontHair,
  smile,
} from './saemi.ts';

// 골목을 걷는 새미. 카디건과 원피스 차림 그대로 몸만 옆으로 조금 튼다.

const drawWalk = (pose: AlleyPose): SpriteSource =>
  drawMini(`alley-saemi-${pose}`, CANVAS, {
    body: [
      risen(pose, backHair, walkingArm(CANVAS, pose, 'far', BUILD, ARM)),
      walkingLegs(CANVAS, pose, {
        hipY: legTopOf(BUILD),
        size: BUILD.leg,
        leg: 'skin',
        shoe: 'berry',
      }),
      risen(
        pose,
        dressWith(TURN),
        walkingArm(CANVAS, pose, 'near', BUILD, ARM),
        face,
        movedBy(TURN, 0, smile),
        frontHair,
        movedBy(TURN, 0, OPEN_EYES),
      ),
    ],
    around: AROUND,
  });

export const SAEMI_WALKS: readonly SpriteSource[] = ALLEY_POSES.map(drawWalk);
