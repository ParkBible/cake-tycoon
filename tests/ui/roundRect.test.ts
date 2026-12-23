import { describe, expect, it } from 'vitest';
import { PixelCanvas } from '../../art/canvas.ts';
import type { Rect } from '../../src/ui/rect';
import { roundFrameSpans, roundRectSpans } from '../../src/ui/roundRect';

/** 칸마다 몇 번 칠했는지 적은 그림. 안 칠했으면 '.' */
function paint(spans: readonly Rect[], width: number, height: number): string[] {
  const counts = Array.from({ length: height }, () => Array<number>(width).fill(0));
  for (const span of spans) {
    for (let y = span.top; y < span.top + span.height; y++) {
      for (let x = span.left; x < span.left + span.width; x++) {
        const row = counts[y];
        if (row) row[x] = (row[x] ?? 0) + 1;
      }
    }
  }
  return counts.map((row) => row.map((count) => count || '.').join(''));
}

describe('roundRectSpans', () => {
  it('귀퉁이를 계단처럼 깎고 안쪽은 한 번씩만 칠한다', () => {
    const rect = { left: 0, top: 0, width: 8, height: 6 };
    expect(paint(roundRectSpans(rect, 2), 8, 6)).toEqual([
      '..1111..',
      '.111111.',
      '11111111',
      '11111111',
      '.111111.',
      '..1111..',
    ]);
  });

  it.each([0, 1, 2, 3])('귀퉁이를 %i만큼 깎아도 그림의 둥근 네모와 모양이 같다', (corner) => {
    const rect = { left: 1, top: 1, width: 12, height: 9 };
    const drawn = new PixelCanvas(14, 11).roundRect(1, 1, 12, 9, '1', corner).toRows();
    expect(paint(roundRectSpans(rect, corner), 14, 11)).toEqual(drawn);
  });

  it('깎지 않으면 그냥 네모다', () => {
    const rect = { left: 1, top: 0, width: 2, height: 2 };
    expect(paint(roundRectSpans(rect, 0), 4, 2)).toEqual(['.11.', '.11.']);
  });
});

describe('roundFrameSpans', () => {
  it('한 겹이면 속이 빈 테두리다', () => {
    const rect = { left: 0, top: 0, width: 8, height: 6 };
    expect(paint(roundFrameSpans(rect, 2, 1), 8, 6)).toEqual([
      '..1111..',
      '.1....1.',
      '1......1',
      '1......1',
      '.1....1.',
      '..1111..',
    ]);
  });

  it('여러 겹이면 바깥으로 두꺼워지고 겹 사이가 비지 않는다', () => {
    const rect = { left: 1, top: 1, width: 7, height: 6 };
    expect(paint(roundFrameSpans(rect, 1, 2), 9, 8)).toEqual([
      '..11111..',
      '.1111111.',
      '11.....11',
      '11.....11',
      '11.....11',
      '11.....11',
      '.1111111.',
      '..11111..',
    ]);
  });
});
