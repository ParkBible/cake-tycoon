import type { Rect } from './rect';

const BUTTON = { top: 6, width: 24, height: 24, right: 8 } as const;
/** 버튼과 맨 윗줄 글자 사이 */
const TEXT_GAP = 8;

/** 오른쪽 위 구석에 두는 소리 크기 버튼 자리. 버튼이 있는 화면에서는 늘 같은 구석이다 */
export function cornerButtonRect(screenWidth: number): Rect {
  const { top, width, height, right } = BUTTON;
  return { left: screenWidth - right - width, top, width, height };
}

/** 맨 윗줄 오른쪽에 붙는 글자와 그림이 끝나는 자리. 구석 버튼을 비켜 간다 */
export function topLineRight(screenWidth: number): number {
  return cornerButtonRect(screenWidth).left - TEXT_GAP;
}
