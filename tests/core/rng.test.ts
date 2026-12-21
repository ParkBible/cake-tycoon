import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';

describe('createRng', () => {
  it('같은 시드면 같은 순서로 나온다', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect(Array.from({ length: 5 }, () => a.next())).toEqual(
      Array.from({ length: 5 }, () => b.next()),
    );
  });

  it('시드가 다르면 다르게 나온다', () => {
    expect(createRng(1).next()).not.toBe(createRng(2).next());
  });

  it('int는 최소값과 최대값을 둘 다 포함한다', () => {
    const rng = createRng(7);
    const values = new Set(Array.from({ length: 200 }, () => rng.int(3, 5)));
    expect([...values].sort()).toEqual([3, 4, 5]);
  });

  it('빈 목록에서 고르면 에러를 낸다', () => {
    expect(() => createRng(1).pick([])).toThrow();
  });
});
