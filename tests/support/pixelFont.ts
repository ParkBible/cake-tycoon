import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

/** 게임이 쓰는 글꼴의 도트 원본. 글자마다 차지하는 폭(px)이 적혀 있다 */
const FONT_FILE = createRequire(import.meta.url).resolve('galmuri/dist/Galmuri11.bdf');
const CHAR_WIDTHS = new Map(
  [...readFileSync(FONT_FILE, 'utf8').matchAll(/^ENCODING (\d+)[\s\S]*?^DWIDTH (\d+)/gm)].map(
    ([, code, width]) => [String.fromCodePoint(Number(code)), Number(width)] as const,
  ),
);

export function textWidth(text: string): number {
  return [...text].reduce((width, char) => {
    const charWidth = CHAR_WIDTHS.get(char);
    if (charWidth === undefined) throw new Error(`글꼴에 없는 글자: ${char}`);
    return width + charWidth;
  }, 0);
}

/** 낱말 사이에서만 줄을 바꿀 때 몇 줄이 되는지 */
export function countLines(text: string, lineWidth: number): number {
  return text.split('\n').reduce((lines, paragraph) => {
    let isFirst = true;
    let filled = 0;
    let count = 1;
    for (const word of paragraph.split(/(?<= )/)) {
      const width = textWidth(word);
      if (!isFirst && filled + width > lineWidth) {
        count += 1;
        filled = 0;
      }
      filled += width;
      isFirst = false;
    }
    return lines + count;
  }, 0);
}
