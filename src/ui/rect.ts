/** 화면 위 네모 영역. 위치와 크기는 모두 기준 해상도(config.ts의 SCREEN_SIZES)의 정수 픽셀 */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** 네모를 바깥으로 넓히는 폭. horizontal은 좌우 각각, vertical은 위아래 각각 */
export interface Padding {
  readonly horizontal: number;
  readonly vertical: number;
}

export function rectCenterX(rect: Rect): number {
  return rect.left + rect.width / 2;
}

/** 누르는 범위를 그림보다 넓힐 때 쓴다 */
export function expandRect(rect: Rect, padding: Padding): Rect {
  return {
    left: rect.left - padding.horizontal,
    top: rect.top - padding.vertical,
    width: rect.width + padding.horizontal * 2,
    height: rect.height + padding.vertical * 2,
  };
}

/** 가운데를 기준으로 똑같은 간격으로 늘어놓은 x 좌표들 */
export function spreadAround(centerX: number, count: number, step: number): number[] {
  const firstX = centerX - ((count - 1) * step) / 2;
  return Array.from({ length: count }, (_, i) => firstX + i * step);
}

/** 너비가 같은 것 count개를 centerX에 가운데 정렬할 때 첫 번째의 왼쪽 위치 */
export function centeredRowLeft(
  centerX: number,
  count: number,
  width: number,
  gap: number,
): number {
  return Math.round(centerX - (width * count + gap * (count - 1)) / 2);
}
