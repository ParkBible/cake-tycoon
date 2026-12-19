/**
 * 반투명 픽셀을 완전히 보이거나 완전히 안 보이게 바꾼다. RGBA 배열을 그 자리에서 고친다.
 * 브라우저가 픽셀 폰트 가장자리를 번지게 그린 것을 다시 또렷한 픽셀로 되돌리는 데 쓴다.
 */
export function binarizeAlpha(rgba: Uint8ClampedArray, threshold: number): void {
  for (let i = 3; i < rgba.length; i += 4) {
    rgba[i] = (rgba[i] ?? 0) >= threshold ? 255 : 0;
  }
}
