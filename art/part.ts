import { PixelCanvas } from './canvas.ts';
import { flipRows, mirrorRows, recolor, type ColorSwap } from './sprite.ts';

/** 서 있는 사람의 조각은 모두 이 너비 안에서 자리를 잡는다. 뒤집을 때 이 가운데가 축이 된다 */
const PERSON_WIDTH = 32;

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

/** 한쪽 팔을 그려 두고 반대쪽 팔로 쓸 때처럼, 조각을 몸의 반대편으로 뒤집는다 */
export const flipped = (part: Part, frameWidth = PERSON_WIDTH): Part => ({
  ...part,
  left: frameWidth - part.left - (part.rows[0]?.length ?? 0),
  rows: flipRows(part.rows),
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
