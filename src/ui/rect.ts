/** 화면 위 네모 영역. 위치와 크기는 모두 640×360 기준 정수 픽셀 */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export function rectCenterX(rect: Rect): number {
  return rect.left + rect.width / 2;
}
