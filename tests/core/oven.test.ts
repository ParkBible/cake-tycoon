import { describe, expect, it } from 'vitest';
import { bakeProgress, EMPTY_OVEN, startBaking, tickOven } from '../../src/core/oven';

const BURN_MS = 6000;

describe('oven', () => {
  it('굽는 시간이 다 지나면 다 구워진다', () => {
    let oven = startBaking('choco', 4000);
    oven = tickOven(oven, 3999, BURN_MS);
    expect(oven.status).toBe('baking');
    oven = tickOven(oven, 1, BURN_MS);
    expect(oven).toEqual({ status: 'done', sheet: 'choco', restingMs: 0 });
  });

  it('굽는 중에는 진행도가 0에서 1로 올라간다', () => {
    const oven = tickOven(startBaking('vanilla', 4000), 1000, BURN_MS);
    expect(bakeProgress(EMPTY_OVEN)).toBe(0);
    expect(bakeProgress(oven)).toBe(0.25);
    expect(bakeProgress(tickOven(oven, 3000, BURN_MS))).toBe(1);
  });

  it('다 구운 뒤 정해진 시간을 더 두면 탄다', () => {
    let oven = tickOven(startBaking('vanilla', 4000), 4000, BURN_MS);
    oven = tickOven(oven, BURN_MS - 1, BURN_MS);
    expect(oven.status).toBe('done');
    oven = tickOven(oven, 1, BURN_MS);
    expect(oven).toEqual({ status: 'burnt' });
    expect(bakeProgress(oven)).toBe(1);
  });

  it('한 번에 큰 시간이 지나도 굽기 다음 타기까지 이어서 계산한다', () => {
    const oven = tickOven(startBaking('vanilla', 4000), 4000 + BURN_MS, BURN_MS);
    expect(oven).toEqual({ status: 'burnt' });
  });

  it('타는 시간이 없으면 다 구운 채로 계속 있다', () => {
    const oven = tickOven(startBaking('vanilla', 4000), 999_999, null);
    expect(oven.status).toBe('done');
  });

  it('비어 있거나 탄 오븐은 시간이 지나도 그대로다', () => {
    const burnt = tickOven(startBaking('vanilla', 100), 100 + BURN_MS, BURN_MS);
    expect(tickOven(EMPTY_OVEN, 5000, BURN_MS)).toBe(EMPTY_OVEN);
    expect(tickOven(burnt, 5000, BURN_MS)).toBe(burnt);
  });
});
