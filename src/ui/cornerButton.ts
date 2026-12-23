import type { Rect } from './rect';

/** 소리 크기 버튼. marginRight는 화면 오른쪽 끝과의 사이 */
export const CORNER_BUTTON = { top: 6, width: 24, height: 24, marginRight: 8 } as const;
/** 그림은 작게 두고 화면 구석까지 넓게 눌리게 한다. 아래로는 첫 손님 자리와 겹치지 않는다 */
const HIT = { width: 44, height: 40 } as const;
/** 버튼과 맨 윗줄 글자 사이 */
const TEXT_GAP = 8;

/** 오른쪽 위 구석. 버튼이 있는 화면에서는 늘 같은 구석이다 */
export function cornerButtonRect(screenWidth: number): Rect {
  const { top, width, height, marginRight } = CORNER_BUTTON;
  return { left: screenWidth - marginRight - width, top, width, height };
}

export function cornerButtonHitRect(screenWidth: number): Rect {
  return { left: screenWidth - HIT.width, top: 0, ...HIT };
}

/** 맨 윗줄 오른쪽에 붙는 글자와 그림이 끝나는 자리. 구석 버튼을 비켜 간다 */
export function topLineRight(screenWidth: number): number {
  return cornerButtonRect(screenWidth).left - TEXT_GAP;
}
