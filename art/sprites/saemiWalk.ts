import { ALLEY_POSES, type AlleyPose } from '../../src/data/alley/cast.ts';
import { centeredOn } from '../centered.ts';
import { SAEMI_BUILD as BUILD, legTopOf } from '../figure.ts';
import { box, union } from '../mask.ts';
import { MINI_COLORS, drawMini, movedBy, type Layer } from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { TURN, risen, walkingArm, walkingLegs } from '../walk.ts';
import { AROUND, CANVAS, OPEN_EYES, backHair, face, frontHair, smile } from './saemi.ts';

// 골목을 걷는 새미. 카디건과 원피스 차림 그대로 몸만 옆으로 조금 튼다.

const CX = CANVAS.centerX;
const { symmetric } = centeredOn(CX);

const dress: Layer = (p) => {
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
  p.stamp(['Ccc..ccC', '.CchhcC.', '..h..h..'], CX - 4 + TURN, 27, MINI_COLORS);
};

const ARM = { sleeve: 'sage', sleeveLength: 0.64 } as const;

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
        dress,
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
