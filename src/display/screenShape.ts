import type { ScreenShape } from '../config';

/** 창 모양에 맞는 화면 배치. 두 배치는 가로세로만 바뀐 같은 크기라, 창과 방향이 같은 쪽이 늘 더 크게 보인다 */
export function pickScreenShape(viewWidth: number, viewHeight: number): ScreenShape {
  return viewHeight > viewWidth ? 'tall' : 'wide';
}
