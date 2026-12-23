import { GAME_HEIGHT } from '../config';

const LEFT = 12;
const HEIGHT = 20;
const BOTTOM_MARGIN = 8;

/** 디버그 버튼은 어느 화면에서나 왼쪽 아래에서 시작한다 */
export const DEBUG_BUTTON_AREA = {
  left: LEFT,
  top: GAME_HEIGHT - BOTTOM_MARGIN - HEIGHT,
  height: HEIGHT,
} as const;
