import type { ScreenShape, Size } from '../config';

// 휴대폰 키보드가 올라오면 그만큼 창을 줄이는 브라우저가 있다. 키보드가 떠 있는 동안에는 창 모양을 그대로 믿으면 안 된다.
// 여기서 fitted는 마지막으로 화면을 맞춘 창 크기, view는 지금 창 크기다

/**
 * 폭은 그대로고 높이만 줄었는지. 키보드가 떠 있을 때 이러면 키보드가 창을 가린 것이라 화면을 다시 맞추지 않는다.
 * 맞추면 게임이 쪼그라들고, 세로로 들었는데도 가로 배치로 바뀌면서 치던 입력창이 사라진다
 */
export function isOnlyShorter(fitted: Size, view: Size): boolean {
  return view.width === fitted.width && view.height < fitted.height;
}

/**
 * 키보드가 떠 있을 때 쓸 배치. 세로로 들어도 키보드 때문에 창이 옆으로 길 수 있어서 창 모양 대신 폭이 어떻게 바뀌었는지를 본다.
 * 휴대폰을 세로로 돌리면 폭이 좁아지고, 가로로 돌리면 넓어진다
 */
export function pickShapeBehindKeyboard(
  fitted: Size,
  view: Size,
  fittedShape: ScreenShape,
): ScreenShape {
  if (view.width === fitted.width) return fittedShape;
  return view.width < fitted.width ? 'tall' : 'wide';
}
