export interface ViewSize {
  readonly width: number;
  readonly height: number;
}

/**
 * 글자를 치는 동안 창 크기가 바뀐 것이 휴대폰 키보드 때문인지. fitted는 마지막으로 화면을 맞춘 창 크기다.
 * 키보드가 올라오면 그만큼 창을 줄이는 브라우저가 있다. 그때마다 화면을 다시 맞추면 게임이 쪼그라들고,
 * 세로로 들었는데도 가로 배치로 바뀌면서 치던 입력창이 사라진다.
 * 폭까지 바뀌었으면 휴대폰을 돌린 것이다
 */
export function isShrunkByKeyboard(fitted: ViewSize, view: ViewSize): boolean {
  return view.width === fitted.width && view.height < fitted.height;
}
