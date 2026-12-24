/**
 * PixelText의 y에서 실제 글자가 시작하는 자리와 글자 높이.
 * Phaser가 악센트(É)와 꼬리(q)가 들어갈 자리를 위아래에 비워 두기 때문에, 눈에 보이는 글자는 y보다 아래에서 시작한다
 */
const GLYPH = { top: 3, height: 11 } as const;
/** 줄 간격을 따로 주지 않았을 때 한 줄이 차지하는 높이 */
export const LINE_HEIGHT = 16;

/** 글자가 top부터 height만큼인 칸의 위아래 가운데로 보이게 하는 PixelText의 y */
export function centeredTextY(top: number, height: number, lineCount = 1): number {
  const textHeight = GLYPH.height + (lineCount - 1) * LINE_HEIGHT;
  return top + Math.floor((height - textHeight) / 2) - GLYPH.top;
}
