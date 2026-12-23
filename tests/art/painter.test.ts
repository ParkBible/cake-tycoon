import { describe, expect, it } from 'vitest';
import { box } from '../../art/mask.ts';
import { Painter } from '../../art/painter.ts';
import { stepped, tone } from '../../art/ramps.ts';

const PINK = tone('rose', 3);

describe('Painter', () => {
  it('도화지 밖으로 나간 부분은 잘라 낸다', () => {
    expect(new Painter(3, 2).rect(2, -1, 4, 2, 'A').toRows()).toEqual(['..A', '...']);
  });

  it('맨 윗줄을 0보다 위로 잡으면 음수 좌표에도 그린다', () => {
    const p = new Painter(2, 3, '.', -2).rect(0, -2, 2, 1, 'A').set(1, 0, 'B');
    expect(p.toRows()).toEqual(['AA', '..', '.B']);
    expect(p.get(0, -2)).toBe('A');
  });

  it('맨 윗줄이 0보다 위여도 0보다 위에 있는 모양을 끝까지 칠한다', () => {
    const p = new Painter(2, 4, '.', -2).fill(box(0, -1, 2, 2), 'A');
    expect(p.toRows()).toEqual(['..', 'AA', 'AA', '..']);
  });

  it('테두리와 그늘을 정한 자리에만 넣는다', () => {
    const p = new Painter(4, 3).cel(box(0, 0, 4, 3), 'rose', { line: 0, shade: box(2, 0, 2, 3) });
    const line = tone('rose', 0);
    expect(p.toRows()).toEqual([
      line.repeat(4),
      line + PINK + tone('rose', 2) + line,
      line.repeat(4),
    ]);
  });

  it('소재를 바꿔 칠해도 명암 단계는 그대로다', () => {
    const p = new Painter(3, 1)
      .set(0, 0, PINK)
      .set(1, 0, stepped(PINK, -1))
      .set(2, 0, tone('sage', 3))
      .repaint(box(0, 0, 3, 1), 'rose', 'cream');
    expect(p.toRows()).toEqual([tone('cream', 3) + tone('cream', 2) + tone('sage', 3)]);
  });
});
