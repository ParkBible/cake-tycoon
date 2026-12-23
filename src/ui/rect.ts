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

/** 누르는 범위를 그림보다 넓힐 때 쓴다. 좌우로 x, 위아래로 y만큼 늘린다 */
export function expandRect(rect: Rect, x: number, y: number): Rect {
  return {
    left: rect.left - x,
    top: rect.top - y,
    width: rect.width + x * 2,
    height: rect.height + y * 2,
  };
}
