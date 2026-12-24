import { ALLEY_POSES, type AlleyPose } from '../../src/data/alley/cast.ts';
import { centeredOn } from '../centered.ts';
import { box, union, type Point } from '../mask.ts';
import { MINI_COLORS, drawMini, movedBy, type Layer } from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { TURN, risen, walkingArm, walkingLegs } from '../walk.ts';
import { AROUND, CANVAS, OPEN_EYES, backHair, face, frontHair, smile } from './saemi.ts';

// 골목을 걷는 새미. 카디건과 원피스 차림 그대로 몸만 옆으로 조금 튼다.

const CX = CANVAS.centerX;
const { symmetric } = centeredOn(CX);

const dress: Layer = (p) => {
  p.cel(symmetric([3, 25], [5.6, 28], [5.6, 33], [7.6, 37], [9.6, 40.4], [5, 41.4]), 'cream', {
    base: 4,
    line: 1,
    shade: union(box(CX - 4, 37, 1, 4), box(CX + 1, 37, 1, 4), box(CX + 5, 37, 6, 4)),
  });
  p.fill(box(CX - 5, 34, 11, 2), tone('rose', 2));
  p.stamp(['Ccc..ccC', '.CchhcC.', '..h..h..'], CX - 4 + TURN, 27, MINI_COLORS);
};

const ARM = { radius: 2.2, sleeve: 'sage', sleeveLength: 0.8 } as const;
const SHOULDER: Point = [5, 29];
const HAND: Point = [6.6, 37];

const drawWalk = (pose: AlleyPose): SpriteSource =>
  drawMini(`alley-saemi-${pose}`, CANVAS, {
    body: [
      risen(
        pose,
        backHair,
        walkingArm(CANVAS, pose, 'far', { ...ARM, shoulder: SHOULDER, hand: HAND }),
      ),
      walkingLegs(CANVAS, pose, { hipY: 39, radius: 2.4, leg: 'skin', shoe: 'berry' }),
      risen(
        pose,
        dress,
        walkingArm(CANVAS, pose, 'near', {
          ...ARM,
          shoulder: [-SHOULDER[0], SHOULDER[1]],
          hand: [-HAND[0], HAND[1]],
        }),
        face,
        movedBy(TURN, 0, smile),
        frontHair,
        movedBy(TURN, 0, OPEN_EYES),
      ),
    ],
    around: AROUND,
  });

export const SAEMI_WALKS: readonly SpriteSource[] = ALLEY_POSES.map(drawWalk);
