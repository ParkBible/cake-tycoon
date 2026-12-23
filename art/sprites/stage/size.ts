import { SCREEN_SIZES, STORY_STAGE_HEADROOM, STORY_STAGE_SCALE } from '../../../src/config.ts';
import { PixelCanvas } from '../../canvas.ts';

// 이야기 배경이 함께 지키는 크기. 화면에는 STORY_STAGE_SCALE배로 키워서 보여 준다.
// 가로 화면에는 0부터 180까지만 보인다. 그 위와 아래는 좁고 긴 세로 화면에서만 보인다

export const STAGE_WIDTH = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;
export const STAGE_TOP = -STORY_STAGE_HEADROOM;
export const STAGE_BOTTOM = STAGE_TOP + SCREEN_SIZES.tall.height / STORY_STAGE_SCALE;
/** 벽이 끝나고 바닥이 시작하는 높이. 사람 발은 이보다 아래에 놓인다. 가로 화면에서는 132부터 대화창에 가린다 */
export const FLOOR_TOP = 84;

export function createStageCanvas(background: string): PixelCanvas {
  return new PixelCanvas(STAGE_WIDTH, STAGE_BOTTOM - STAGE_TOP, background, STAGE_TOP);
}
