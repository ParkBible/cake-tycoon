import { describe, expect, it } from 'vitest';
import { drawRain } from '../../../../art/sprites/stage/rain.ts';

const SKY = 'n';
const WALL = 'C';

// 비는 세 겹이 겹치고 뒤의 비는 앞의 비에 가린다. 떨어지는 거리는 맨 앞의 비(A)로 잰다
describe('drawRain', () => {
  it('하늘이 비치는 칸에만 비를 그린다', () => {
    const backdrop = Array.from({ length: 40 }, () => WALL.repeat(20) + SKY.repeat(20));
    const rows = drawRain(backdrop, SKY).flatMap((frame) => frame.rows);
    expect(rows.every((row) => /^\.{20}/.test(row))).toBe(true);
    expect(rows.some((row) => /[^.]/.test(row))).toBe(true);
  });

  it('하늘이 끝나는 줄까지만 그린다', () => {
    const backdrop = [...Array<string>(30).fill(SKY.repeat(8)), ...Array<string>(50).fill('C')];
    expect(drawRain(backdrop, SKY).map(({ rows }) => rows.length)).toEqual(Array(6).fill(30));
  });

  it('마지막 그림에서 처음 그림으로 넘어갈 때도 똑같은 거리만큼 떨어진다', () => {
    const frames = drawRain(Array<string>(120).fill(SKY.repeat(60)), SKY).map(({ rows }) =>
      rows.map((row) => row.replace(/[^A]/g, '.')),
    );
    const falls = frames.map((frame, i) => fallBetween(frame, frames[(i + 1) % frames.length]));
    expect(falls[0]).toBeGreaterThan(0);
    expect(new Set(falls).size).toBe(1);
  });
});

/** 앞 그림을 몇 줄 내리면 다음 그림이 되는지. 그런 거리가 없으면 -1 */
function fallBetween(before: readonly string[], after: readonly string[] = []): number {
  return before.findIndex(
    (_, fall) => fall > 0 && after.slice(fall).every((row, y) => row === before[y]),
  );
}
