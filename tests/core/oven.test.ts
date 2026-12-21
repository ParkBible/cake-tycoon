import { describe, expect, it } from 'vitest';
import { bakeProgress, EMPTY_OVEN, startBaking, tickOven } from '../../src/core/oven';

describe('oven', () => {
  it('굽는 시간이 다 지나면 다 구워진다', () => {
    let oven = startBaking('choco', 4000);
    oven = tickOven(oven, 3999);
    expect(oven.status).toBe('baking');
    oven = tickOven(oven, 1);
    expect(oven).toEqual({ status: 'done', sheet: 'choco' });
  });

  it('굽는 중에는 진행도가 0에서 1로 올라간다', () => {
    const oven = tickOven(startBaking('vanilla', 4000), 1000);
    expect(bakeProgress(EMPTY_OVEN)).toBe(0);
    expect(bakeProgress(oven)).toBe(0.25);
    expect(bakeProgress(tickOven(oven, 3000))).toBe(1);
  });

  it('비어 있거나 다 구운 오븐은 시간이 지나도 그대로다', () => {
    const done = tickOven(startBaking('vanilla', 100), 100);
    expect(tickOven(EMPTY_OVEN, 5000)).toBe(EMPTY_OVEN);
    expect(tickOven(done, 5000)).toBe(done);
  });
});
