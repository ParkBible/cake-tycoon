export interface ZoomInput {
  viewWidth: number;
  viewHeight: number;
  devicePixelRatio: number;
  gameWidth: number;
  gameHeight: number;
}

/**
 * 기준 해상도를 화면에 맞춰 키울 배율(CSS 픽셀 기준)을 구한다.
 *
 * 게임 픽셀 하나가 기기 픽셀 정수 개에 딱 맞아야 픽셀 아트가 고르게 보인다.
 * 그래서 기기 픽셀 기준으로 정수 배율을 고른 뒤 CSS 배율로 되돌린다.
 * 화면이 기준 해상도보다 작으면 정수로 맞출 수 없으니 화면에 들어가게만 줄인다.
 */
export function computeZoom({
  viewWidth,
  viewHeight,
  devicePixelRatio,
  gameWidth,
  gameHeight,
}: ZoomInput): number {
  const deviceScale = Math.min(
    (viewWidth * devicePixelRatio) / gameWidth,
    (viewHeight * devicePixelRatio) / gameHeight,
  );
  const scale = deviceScale < 1 ? deviceScale : Math.floor(deviceScale);
  return scale / devicePixelRatio;
}
