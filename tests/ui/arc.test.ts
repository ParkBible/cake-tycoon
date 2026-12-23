import { describe, expect, it } from 'vitest';
import { arcPoint } from '../../src/ui/arc';

const from = { x: 100, y: 200 };
const to = { x: 200, y: 100 };

describe('arcPoint', () => {
  it('출발한 곳에서 시작해 도착할 곳에서 끝난다', () => {
    expect(arcPoint(from, to, 30, 0)).toEqual(from);
    expect(arcPoint(from, to, 30, 1)).toEqual(to);
  });

  it('가운데에서 곧은 길보다 height만큼 높다', () => {
    expect(arcPoint(from, to, 30, 0.5)).toEqual({ x: 150, y: 120 });
  });

  it('height가 0이면 곧게 간다', () => {
    expect(arcPoint(from, to, 0, 0.25)).toEqual({ x: 125, y: 175 });
  });

  it('픽셀이 어긋나지 않게 언제나 정수 좌표를 준다', () => {
    const { x, y } = arcPoint(from, to, 31, 0.337);
    expect([x, y].every(Number.isInteger)).toBe(true);
  });
});
