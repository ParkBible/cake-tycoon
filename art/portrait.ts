import { PixelCanvas } from './canvas.ts';
import { flipped, stackParts, type Part } from './part.ts';
import { TRANSPARENT, drawOutline, type SpriteSource } from './sprite.ts';

// 대화창에 나오는 64×64 얼굴 그림을 만드는 도구.
// 서 있는 그림보다 커서 머리와 어깨 윤곽은 줄마다 폭을 숫자로 적고, 눈·코·입만 글자로 적는다.

const SIZE = 64;
const CENTER = SIZE / 2;

/** 줄마다 [시작, 끝) 칸을 칠한 모양. 한쪽에만 지는 그늘처럼 좌우가 다른 곳에 쓴다 */
export function spans(
  pixel: string,
  top: number,
  ranges: readonly (readonly [start: number, end: number])[],
): Part {
  const rows = ranges.map(
    ([start, end]) =>
      TRANSPARENT.repeat(start) + pixel.repeat(end - start) + TRANSPARENT.repeat(SIZE - end),
  );
  return { left: 0, top, rows };
}

/** 가운데에서 양쪽으로 몇 칸씩 칠할지 한 줄씩 적은 모양 */
export function centered(pixel: string, top: number, halfWidths: readonly number[]): Part {
  return spans(
    pixel,
    top,
    halfWidths.map((half) => [CENTER - half, CENTER + half]),
  );
}

export function block(
  pixel: string,
  left: number,
  top: number,
  width: number,
  height: number,
): Part {
  return { left, top, rows: Array<string>(height).fill(pixel.repeat(width)) };
}

/** 왼쪽에 그린 것을 오른쪽에도 뒤집어 놓는다 */
export function bothSides(part: Part): readonly Part[] {
  return [part, flipped(part, SIZE)];
}

/**
 * 조각을 겹쳐 테두리를 두르고 뒤에 배경색을 깐다.
 * 어깨가 그림 끝에서 잘리므로, 가장자리를 비워 두어야 하는 자동 테두리(outlined)는 쓸 수 없다
 */
export function portrait(name: string, background: string, parts: readonly Part[]): SpriteSource {
  const person = stackParts({ width: SIZE, height: SIZE, left: 0, top: 0 }, parts);
  const sheet = new PixelCanvas(SIZE, SIZE, background).stamp(drawOutline(person, 'K'), 0, 0);
  return { name, outline: false, rows: sheet.toRows() };
}
