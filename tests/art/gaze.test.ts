import { expect, it } from 'vitest';
import { tone } from '../../art/ramps.ts';
import { GANG_STANDINGS } from '../../art/sprites/standing/gang.ts';
import { STANDING } from '../../art/standing.ts';

const EYE_WIDTH = 9;
const EYE_GAP = 4;
const SHINE_ROW = 32;

it('배고픈 두칠의 두 눈은 같은 칸에 빛이 맺혀 시선이 어긋나지 않는다', () => {
  const row =
    GANG_STANDINGS.find(({ name }) => name === 'standing-duchil-stirred')?.rows[SHINE_ROW] ?? '';
  const shineIn = (left: number): readonly number[] =>
    [...row.slice(left, left + EYE_WIDTH)].flatMap((pixel, x) =>
      pixel === tone('cream', 4) ? [x] : [],
    );
  const leftEye = shineIn(STANDING.centerX - EYE_GAP - EYE_WIDTH);
  expect(leftEye).toHaveLength(2);
  expect(shineIn(STANDING.centerX + EYE_GAP)).toEqual(leftEye);
});
