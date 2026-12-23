import { describe, expect, it } from 'vitest';
import { Painter } from '../../art/painter.ts';
import { tone } from '../../art/ramps.ts';
import { castShadow, drawPaving, raised, scatter, sunken } from '../../art/scenery.ts';

describe('scatter', () => {
  it('같은 자리에서는 늘 같은 값이 나와서 그림을 다시 만들어도 무늬가 그대로다', () => {
    expect(scatter(12, 34, 5)).toBe(scatter(12, 34, 5));
  });

  it('0 이상 1 미만에 고르게 흩어진다', () => {
    const values = Array.from({ length: 1000 }, (_, i) => scatter(i % 40, Math.floor(i / 40), 7));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThan(1);
    const average = values.reduce((sum, value) => sum + value, 0) / values.length;
    expect(average).toBeCloseTo(0.5, 1);
  });
});

describe('raised와 sunken', () => {
  const RECT = { left: 0, top: 0, width: 4, height: 4 } as const;

  it('튀어나온 판은 왼쪽 위가 밝고 오른쪽 아래가 어둡다', () => {
    const p = new Painter(4, 4);
    raised(p, RECT, 'cream');
    expect(p.get(0, 0)).toBe(tone('cream', 4));
    expect(p.get(1, 1)).toBe(tone('cream', 3));
    expect(p.get(3, 3)).toBe(tone('cream', 2));
  });

  it('파인 자리는 거꾸로 왼쪽 위가 어둡다', () => {
    const p = new Painter(4, 4);
    sunken(p, RECT, 'cream');
    expect(p.get(0, 0)).toBe(tone('cream', 2));
    expect(p.get(3, 3)).toBe(tone('cream', 4));
  });
});

describe('castShadow', () => {
  it('바탕의 소재를 그대로 두고 한 단계만 어둡게 한다', () => {
    const p = new Painter(2, 1).set(0, 0, tone('sage', 3)).set(1, 0, tone('rose', 3));
    castShadow(p, { left: 0, top: 0, width: 2, height: 1 });
    expect(p.toRows()).toEqual([tone('sage', 2) + tone('rose', 2)]);
  });
});

describe('drawPaving', () => {
  it('정한 줄 사이를 빈칸 없이 돌로 채운다', () => {
    const p = new Painter(40, 20);
    drawPaving(p, { left: 0, right: 40, rows: [2, 8, 18], material: 'stone' });
    const rows = p.toRows();
    expect(rows.slice(2, 18).join('')).not.toContain('.');
    expect([rows[0], rows[1], rows[18]]).toEqual(Array(3).fill('.'.repeat(40)));
  });
});
