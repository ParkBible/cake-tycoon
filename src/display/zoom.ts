export interface ZoomInput {
  viewWidth: number;
  viewHeight: number;
  devicePixelRatio: number;
  gameWidth: number;
  gameHeight: number;
  /** 손가락으로 쓰는 기기(휴대폰·태블릿)인지. 이런 기기만 정수 배율을 포기하고 꽉 채울 수 있다 */
  isTouchDevice: boolean;
}

/** 정수 배율이 꽉 채운 크기의 이만큼은 돼야 정수 배율을 쓴다 */
const MIN_INTEGER_FILL = 0.85;

/**
 * 기준 해상도를 화면에 맞춰 키울 배율(CSS 픽셀 기준)을 구한다.
 *
 * 게임 픽셀 하나가 기기 픽셀 정수 개에 딱 맞아야 픽셀 아트가 고르게 보인다.
 * 그래서 기본은 기기 픽셀 기준으로 정수 배율을 고른 뒤 CSS 배율로 되돌린다.
 *
 * 다만 휴대폰을 가로로 들면 주소창 때문에 높이가 기준보다 조금 모자라서,
 * 정수로 내리면 화면의 70%만 쓰게 된다. 휴대폰은 픽셀이 촘촘해서 픽셀 크기가 한 칸씩 달라져도
 * 거의 안 보이므로, 터치 기기에서 정수 배율이 너무 작아지면 화면에 꽉 차게 키운다.
 * 데스크톱은 레티나라도 화면에 가까이 앉아 보므로 정수 배율을 지킨다.
 */
export function computeZoom({
  viewWidth,
  viewHeight,
  devicePixelRatio,
  gameWidth,
  gameHeight,
  isTouchDevice,
}: ZoomInput): number {
  const deviceScale = Math.min(
    (viewWidth * devicePixelRatio) / gameWidth,
    (viewHeight * devicePixelRatio) / gameHeight,
  );
  const integerScale = Math.floor(deviceScale);
  const integerFillsEnough = integerScale / deviceScale >= MIN_INTEGER_FILL;
  const useInteger = integerScale >= 1 && (integerFillsEnough || !isTouchDevice);
  return (useInteger ? integerScale : deviceScale) / devicePixelRatio;
}
