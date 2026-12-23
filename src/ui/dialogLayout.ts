import { SCREEN_SIZES, type ScreenShape } from '../config';

/** 화면 양 끝에 비워 두는 폭. 세로 화면은 좁아서 대사가 두 줄을 넘지 않게 더 바깥까지 쓴다 */
export const DIALOG_MARGIN_X: Readonly<Record<ScreenShape, number>> = { wide: 24, tall: 12 };
/** 대화창 테두리에서 글자까지 */
export const DIALOG_PADDING = { x: 16, y: 14 } as const;

/** 대사 한 줄이 들어가는 폭 */
export function dialogLineWidth(shape: ScreenShape): number {
  return SCREEN_SIZES[shape].width - (DIALOG_MARGIN_X[shape] + DIALOG_PADDING.x) * 2;
}
