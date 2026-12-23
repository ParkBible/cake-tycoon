import type { BigWordId } from '../../src/data/bigWords.ts';
import { PixelCanvas } from '../canvas.ts';
import { STROKE, frost, type FrostingColors } from '../frosting.ts';
import { TRANSPARENT, outlined, type SpriteSource } from '../sprite.ts';

// "READY... OPEN!"처럼 화면에 크게 띄우는 말. 로고와 같은 방법으로 칠한다

/** 가로획 셋(TOP, MIDDLE, BOTTOM)이 두 칸씩 떨어진다. 테두리를 두르면 그 사이가 딱 메워진다 */
const HEIGHT = 19;
const THICK = 5;
const TOP = 0;
const MIDDLE = 7;
const BOTTOM = 14;
/** 이웃한 글자의 테두리끼리 맞닿는 거리 */
const LETTER_GAP = 2;
const SPACE_WIDTH = 7;

/** 글자 하나 크기의 도화지에 획을 긋는다 */
class LetterCanvas extends PixelCanvas {
  constructor(width: number) {
    super(width, HEIGHT);
  }

  bar(x: number, y: number, width: number, height: number): this {
    return this.roundRect(x, y, width, height, STROKE, 1);
  }

  column(x: number): this {
    return this.bar(x, TOP, THICK, HEIGHT);
  }

  row(y: number, width: number): this {
    return this.bar(0, y, width, THICK);
  }

  /** 모서리를 깎지 않은 획. 다른 획과 이어지는 자리에 쓴다 */
  fill(x: number, y: number, width: number, height: number): this {
    return this.rect(x, y, width, height, STROKE);
  }

  hole(x: number, y: number, width: number, height: number): this {
    return this.rect(x, y, width, height, TRANSPARENT);
  }

  /** 'O'처럼 둥글게 이어진 획 */
  ring(): this {
    return this.roundRect(0, TOP, 14, HEIGHT, STROKE, 3).hole(5, 5, 4, 9);
  }
}

const letter = (width: number): LetterCanvas => new LetterCanvas(width);
const drawP = (): LetterCanvas =>
  letter(14).column(0).roundRect(0, TOP, 14, 12, STROKE, 2).hole(5, 5, 4, 2).fill(0, 5, 5, 9);

const LETTERS: Readonly<Record<string, LetterCanvas>> = {
  A: letter(14).ring().fill(0, 12, 5, 6).fill(9, 12, 5, 6).fill(5, 9, 4, 3).hole(5, 12, 4, 7),
  C: letter(14).ring().hole(9, 7, 5, 5),
  D: letter(14).ring().bar(0, TOP, 8, THICK).bar(0, BOTTOM, 8, THICK).column(0),
  E: letter(12).column(0).row(TOP, 12).row(MIDDLE, 11).row(BOTTOM, 12),
  F: letter(12).column(0).row(TOP, 12).row(MIDDLE, 11),
  H: letter(14).column(0).column(9).row(MIDDLE, 14),
  N: letter(15).column(0).column(10).fill(4, 3, 3, 6).fill(6, 6, 3, 6).fill(8, 9, 3, 6),
  O: letter(14).ring(),
  P: drawP(),
  R: drawP().fill(7, 11, 5, 4).bar(9, 13, 5, 6),
  S: letter(13).row(TOP, 13).row(MIDDLE, 13).row(BOTTOM, 13).fill(0, 2, 5, 8).fill(8, 9, 5, 8),
  T: letter(13).row(TOP, 13).column(4),
  U: letter(14).ring().bar(0, TOP, THICK, 9).bar(9, TOP, THICK, 9).hole(5, TOP, 4, 9),
  Y: letter(14)
    .bar(0, TOP, 5, 9)
    .bar(9, TOP, 5, 9)
    .roundRect(1, 6, 12, 6, STROKE, 2)
    .bar(4, 8, 6, 11),
  '!': letter(5).bar(0, TOP, THICK, 12).bar(0, BOTTOM, THICK, THICK),
  '.': letter(5).bar(0, BOTTOM, THICK, THICK),
};

const PINK: FrostingColors = { body: 'p', shade: 'O', cream: 'C' };
const GOLD: FrostingColors = { body: 'V', shade: 'v', cream: 'C' };
const RED: FrostingColors = { body: 'Q', shade: 'q', cream: 'C' };

const BIG_WORDS: Readonly<Record<BigWordId, { text: string; colors: FrostingColors }>> = {
  ready: { text: 'READY...', colors: GOLD },
  open: { text: 'OPEN!', colors: PINK },
  'rush-hour': { text: 'RUSH HOUR!', colors: RED },
  perfect: { text: 'PERFECT!', colors: GOLD },
};

function drawWord(text: string, colors: FrostingColors): string[] {
  const placed: { left: number; rows: readonly string[] }[] = [];
  let left = 1;
  for (const character of text) {
    if (character === ' ') {
      left += SPACE_WIDTH;
      continue;
    }
    const rows = LETTERS[character]?.toRows();
    if (!rows) throw new Error(`그려 두지 않은 글자: '${character}'`);
    placed.push({ left, rows });
    left += (rows[0]?.length ?? 0) + LETTER_GAP;
  }
  const canvas = new PixelCanvas(left - LETTER_GAP + 1, HEIGHT + 2);
  for (const { left: x, rows } of placed) canvas.stamp(rows, x, 1);
  // 로고보다 글자가 작아서 획마다 크림을 얹으면 알아보기 어렵다. 맨 위에만 남긴다
  return frost(canvas.toRows(), colors).map((row, y) =>
    y <= THICK ? row : row.replaceAll(colors.cream, colors.body),
  );
}

export const BIG_WORD_SPRITES: readonly SpriteSource[] = Object.entries(BIG_WORDS).map(
  ([id, { text, colors }]) => outlined(`word-${id}`, drawWord(text, colors)),
);
