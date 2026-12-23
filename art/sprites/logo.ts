import { PixelCanvas } from '../canvas.ts';
import { STROKE, frost } from '../frosting.ts';
import { GOLD_CROWN } from '../motifs.ts';
import { TRANSPARENT, outlined, type SpriteSource } from '../sprite.ts';

// 타이틀에 거는 '케이크타이쿤'. 글자마다 한 칸씩 놓고, 획은 모서리를 살짝 깎은 막대로 그린다

const CELL_WIDTH = 38;
/** 글자가 통통 튀는 것처럼 하나씩 번갈아 내려 놓는 거리 */
const LETTER_DROPS = [4, 0, 4, 0, 4, 0] as const;
/** 왕관과 딸기가 들어갈 자리를 남긴다 */
const LETTERS_TOP = 4;
const SIZE = { width: CELL_WIDTH * LETTER_DROPS.length + 1, height: 46 } as const;

/** 'ㅇ'의 바깥 원과, 거기서 구멍까지의 두께 */
const RING = { top: 3, width: 26, height: 28, holeInset: 7 } as const;

type DrawLetter = (canvas: PixelCanvas, left: number, top: number) => void;

function bar(canvas: PixelCanvas, x: number, y: number, width: number, height: number): void {
  canvas.roundRect(x, y, width, height, STROKE, 1);
}

const drawKe: DrawLetter = (canvas, left, top) => {
  bar(canvas, left, top + 2, 17, 7);
  bar(canvas, left, top + 13, 17, 7);
  bar(canvas, left + 10, top + 2, 7, 29);
  bar(canvas, left + 17, top + 14, 6, 6);
  bar(canvas, left + 20, top, 6, 37);
  bar(canvas, left + 28, top, 6, 37);
};

const drawI: DrawLetter = (canvas, left, top) => {
  const { width, height, holeInset } = RING;
  canvas
    .ellipse(left, top + RING.top, width, height, STROKE)
    .ellipse(
      left + holeInset,
      top + RING.top + holeInset,
      width - holeInset * 2,
      height - holeInset * 2,
      TRANSPARENT,
    );
  bar(canvas, left + 28, top, 7, 37);
};

const drawKeu: DrawLetter = (canvas, left, top) => {
  bar(canvas, left + 4, top, 26, 7);
  bar(canvas, left + 4, top + 11, 26, 7);
  bar(canvas, left + 23, top, 7, 26);
  bar(canvas, left, top + 28, 34, 8);
};

const drawTa: DrawLetter = (canvas, left, top) => {
  bar(canvas, left, top + 2, 7, 30);
  bar(canvas, left, top + 2, 20, 7);
  bar(canvas, left, top + 13, 19, 7);
  bar(canvas, left, top + 25, 20, 7);
  bar(canvas, left + 22, top, 7, 37);
  bar(canvas, left + 28, top + 14, 7, 7);
};

const drawKun: DrawLetter = (canvas, left, top) => {
  bar(canvas, left + 5, top, 25, 6);
  bar(canvas, left + 5, top + 8, 25, 5);
  bar(canvas, left + 24, top, 6, 16);
  bar(canvas, left, top + 17, 35, 6);
  bar(canvas, left + 17, top + 17, 6, 11);
  bar(canvas, left + 5, top + 25, 6, 13);
  bar(canvas, left + 5, top + 32, 25, 6);
};

const LETTERS: readonly DrawLetter[] = [drawKe, drawI, drawKeu, drawTa, drawI, drawKun];

const STRAWBERRY = [
  '...F.F...',
  '..FFFFF..',
  '.QQfFfQQ.',
  'QQQQfQQQq',
  'QCQQQQQQq',
  'QQQQCQQqq',
  '.QQQQQQq.',
  '..QQCQq..',
  '...QQq...',
];

function drawLogo(): string[] {
  const letterPlaces = LETTERS.map((draw, i) => ({
    draw,
    left: 1 + i * CELL_WIDTH,
    top: LETTERS_TOP + (LETTER_DROPS[i] ?? 0),
  }));
  const strokes = new PixelCanvas(SIZE.width, SIZE.height);
  for (const { draw, left, top } of letterPlaces) draw(strokes, left, top);

  const canvas = new PixelCanvas(SIZE.width, SIZE.height);
  canvas.stamp(frost(strokes.toRows(), { body: 'p', shade: 'O', cream: 'C' }), 0, 0);
  const [firstI, secondI] = letterPlaces.filter(({ draw }) => draw === drawI);
  if (firstI) canvas.stamp(GOLD_CROWN, firstI.left + 4, firstI.top + RING.top - 6);
  if (secondI) canvas.stamp(STRAWBERRY, secondI.left + 9, secondI.top + RING.top - 7);
  return canvas.toRows();
}

export const LOGO_SPRITE: SpriteSource = outlined('title-logo', drawLogo());
