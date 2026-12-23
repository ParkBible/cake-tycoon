import { GAME_HEIGHT, GAME_WIDTH, STORY_STAGE_SCALE } from '../../../src/config.ts';

// 이야기 배경이 함께 지키는 크기. 화면에는 STORY_STAGE_SCALE배로 키워서 보여 준다.

export const STAGE_WIDTH = GAME_WIDTH / STORY_STAGE_SCALE;
export const STAGE_HEIGHT = GAME_HEIGHT / STORY_STAGE_SCALE;
/** 벽이 끝나고 바닥이 시작하는 높이. 사람 발은 이보다 아래에 놓인다. 132부터는 대화창에 가린다 */
export const FLOOR_TOP = 84;
