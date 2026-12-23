import { PixelCanvas } from './canvas.ts';
import { mirrorRows, recolor, type ColorSwap } from './sprite.ts';

/** 사람을 이루는 조각(몸, 얼굴, 머리 …) 하나. 따로 그려 두고 겹쳐서 여러 모습을 만든다 */
export interface Part {
  readonly left: number;
  readonly top: number;
  readonly rows: readonly string[];
}

/** 왼쪽 반만 적어 좌우로 펼친 조각 */
export const mirrored = (top: number, leftHalves: readonly string[]): Part => ({
  left: 0,
  top,
  rows: mirrorRows(leftHalves),
});

export const colored = (part: Part, swaps: ColorSwap): Part => ({
  ...part,
  rows: recolor(part.rows, swaps),
});

export const moved = (part: Part, x: number, y: number): Part => ({
  ...part,
  left: part.left + x,
  top: part.top + y,
});

export interface PartCanvas {
  readonly width: number;
  readonly height: number;
  /** 조각의 (0, 0)이 놓일 자리. 팔을 뻗거나 머리 위에 무언가 뜨는 모습은 둘레를 더 넓게 잡는다 */
  readonly left: number;
  readonly top: number;
}

/** 조각들을 한 장으로 겹친다. 아래에 깔리는 것부터 적는다 */
export function stackParts(canvas: PartCanvas, parts: readonly Part[]): string[] {
  const sheet = new PixelCanvas(canvas.width, canvas.height);
  for (const { left, top, rows } of parts) sheet.stamp(rows, canvas.left + left, canvas.top + top);
  return sheet.toRows();
}
