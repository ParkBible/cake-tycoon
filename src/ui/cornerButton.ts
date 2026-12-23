import { GAME_WIDTH } from '../config';
import type { Rect } from './rect';

/** 오른쪽 위 구석에 두는 소리 크기 버튼 자리. 버튼이 있는 화면에서는 늘 같은 자리다 */
export const CORNER_BUTTON: Rect = { left: GAME_WIDTH - 32, top: 6, width: 24, height: 24 };
/** 맨 윗줄 오른쪽에 붙는 글자와 그림이 끝나는 자리. 구석 버튼을 비켜 간다 */
export const TOP_LINE_RIGHT = CORNER_BUTTON.left - 8;
