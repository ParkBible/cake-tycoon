import { SCREEN_SHAPES, type ScreenShape } from '../../src/config.ts';
import { PixelCanvas } from '../canvas.ts';
import { PINK_FROSTING, STROKE, StrokeCanvas, frost } from '../frosting.ts';
import { TRANSPARENT, mirrorRows, outlined, type SpriteSource } from '../sprite.ts';

// 타이틀에 거는 '케이크타이쿤'. 글자마다 한 칸씩 놓고, 획은 모서리를 살짝 깎은 막대로 그린다

const CELL = { width: 38, height: 46 } as const;
/** 글자가 통통 튀는 것처럼 하나씩 번갈아 내려 놓는 거리 */
const LETTER_DROP = 4;
/** 왕관과 딸기가 들어갈 자리를 남긴다 */
const LETTERS_TOP = 4;
/** 한 줄에 놓는 글자 수. 세로 화면에서는 '케이크'와 '타이쿤'을 두 줄로 쌓는다 */
const LETTERS_PER_LINE: Readonly<Record<ScreenShape, number>> = { wide: 6, tall: 3 };

/** 'ㅇ'의 바깥 원과, 거기서 구멍까지의 두께 */
const RING = { top: 3, width: 26, height: 28, holeInset: 7 } as const;

type DrawLetter = (canvas: StrokeCanvas, left: number, top: number) => void;

const drawKe: DrawLetter = (canvas, left, top) => {
  canvas
    .bar(left, top + 2, 17, 7)
    .bar(left, top + 13, 17, 7)
    .bar(left + 10, top + 2, 7, 29)
    .bar(left + 17, top + 14, 6, 6)
    .bar(left + 20, top, 6, 37)
    .bar(left + 28, top, 6, 37);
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
    )
    .bar(left + 28, top, 7, 37);
};

const drawKeu: DrawLetter = (canvas, left, top) => {
  canvas
    .bar(left + 4, top, 26, 7)
    .bar(left + 4, top + 11, 26, 7)
    .bar(left + 23, top, 7, 26)
    .bar(left, top + 28, 34, 8);
};

const drawTa: DrawLetter = (canvas, left, top) => {
  canvas
    .bar(left, top + 2, 7, 30)
    .bar(left, top + 2, 20, 7)
    .bar(left, top + 13, 19, 7)
    .bar(left, top + 25, 20, 7)
    .bar(left + 22, top, 7, 37)
    .bar(left + 28, top + 14, 7, 7);
};

const drawKun: DrawLetter = (canvas, left, top) => {
  canvas
    .bar(left + 5, top, 25, 6)
    .bar(left + 5, top + 8, 25, 5)
    .bar(left + 24, top, 6, 16)
    .bar(left, top + 17, 35, 6)
    .bar(left + 17, top + 17, 6, 11)
    .bar(left + 5, top + 25, 6, 13)
    .bar(left + 5, top + 32, 25, 6);
};

const LETTERS: readonly DrawLetter[] = [drawKe, drawI, drawKeu, drawTa, drawI, drawKun];

/** 첫 '이' 위에 얹는 금관 */
const GOLD_CROWN = mirrorRows([
  '........V',
  'V......VV',
  'VV....VVV',
  'VVV..VVVV',
  'VVVVVVVVp',
  'VVVVVVVVp',
  'vvvvvvvvv',
]);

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

function drawLogo(shape: ScreenShape): SpriteSource {
  const perLine = LETTERS_PER_LINE[shape];
  const letterPlaces = LETTERS.map((draw, i) => {
    const lineTop = Math.floor(i / perLine) * CELL.height;
    return {
      draw,
      left: 1 + (i % perLine) * CELL.width,
      top: lineTop + LETTERS_TOP + (i % 2 === 0 ? LETTER_DROP : 0),
    };
  });
  const width = CELL.width * perLine + 1;
  const height = CELL.height * Math.ceil(LETTERS.length / perLine);
  const strokes = new StrokeCanvas(width, height);
  for (const { draw, left, top } of letterPlaces) draw(strokes, left, top);

  const canvas = new PixelCanvas(width, height);
  canvas.stamp(frost(strokes.toRows(), PINK_FROSTING), 0, 0);
  const [firstI, secondI] = letterPlaces.filter(({ draw }) => draw === drawI);
  if (firstI) canvas.stamp(GOLD_CROWN, firstI.left + 4, firstI.top + RING.top - 6);
  if (secondI) canvas.stamp(STRAWBERRY, secondI.left + 9, secondI.top + RING.top - 7);
  return outlined(`title-logo-${shape}`, canvas.toRows());
}

export const LOGO_SPRITES: readonly SpriteSource[] = SCREEN_SHAPES.map(drawLogo);
