import { describe, expect, it } from 'vitest';
import { createRng, type Rng } from '../../src/core/rng';
import {
  EMPTY_GLASS,
  glassNews,
  glassStep,
  pickTeaWish,
  pressGlass,
  tickGlass,
  type Glass,
  type TeaService,
} from '../../src/core/tea';
import { GLASS_STEPS } from '../../src/data/glass';
import { TEA_SERVICE } from '../../src/data/tea';

const tea: TeaService = {
  price: 10,
  pourMs: 1000,
  readyLevel: 0.7,
  thirstyShare: 0.5,
  teaOnlyShare: 0.5,
};
const rolling = (...rolls: number[]): Rng => ({ ...createRng(1), next: () => rolls.shift() ?? 0 });

describe('냉차 잔', () => {
  it('누르면 차오르고, 알맞게 찼을 때 다시 누르면 다 된다', () => {
    const pouring = pressGlass(EMPTY_GLASS, tea);
    expect(pouring).toEqual({ status: 'pouring', level: 0 });
    const full = tickGlass(pouring, 800, tea);
    expect(pressGlass(full, tea)).toEqual({ status: 'ready', level: 0.8 });
  });

  it('덜 찼을 때 멈추면 다시 눌러 마저 따른다', () => {
    const short = pressGlass(tickGlass({ status: 'pouring', level: 0 }, 300, tea), tea);
    expect(short).toEqual({ status: 'short', level: 0.3 });
    expect(tickGlass(short, 5000, tea)).toBe(short);
    expect(pressGlass(short, tea)).toEqual({ status: 'pouring', level: 0.3 });
  });

  it('안 멈추면 넘치고, 넘친 잔은 눌러서 치운다', () => {
    const spilled = tickGlass({ status: 'pouring', level: 0.9 }, 100, tea);
    expect(spilled).toEqual({ status: 'spilled' });
    expect(pressGlass(spilled, tea)).toBe(EMPTY_GLASS);
  });

  it('다 된 잔은 눌러도 그대로고 식거나 줄지 않는다', () => {
    const ready = { status: 'ready', level: 0.8 } as const;
    expect(pressGlass(ready, tea)).toBe(ready);
    expect(tickGlass(ready, 60_000, tea)).toBe(ready);
  });

  it('멈출 수 있는 틈은 손이 느린 사람도 맞출 만큼 길다', () => {
    const { pourMs, readyLevel } = TEA_SERVICE;
    expect((1 - readyLevel) * pourMs).toBeGreaterThanOrEqual(600);
  });
});

describe('잔이 차오르는 동안 생기는 일', () => {
  const pouring = (level: number): Glass => ({ status: 'pouring', level });

  it('따르기 시작하자마자 한 단계 차 보이고, 넘치기 직전에 마지막 단계가 된다', () => {
    expect(glassStep(EMPTY_GLASS)).toBe(0);
    expect(glassStep(pouring(0.01))).toBe(1);
    expect(glassStep({ status: 'short', level: 0.5 })).toBe(GLASS_STEPS / 2);
    expect(glassStep(pouring(0.99))).toBe(GLASS_STEPS);
  });

  it('한 단계 차오를 때마다 한 번씩만 알린다', () => {
    expect(glassNews(pouring(0.11), pouring(0.15), tea)).toEqual([]);
    expect(glassNews(pouring(0.19), pouring(0.21), tea)).toEqual([{ type: 'tea-rising', step: 3 }]);
  });

  it('내줄 수 있을 만큼 찬 순간을 알린다', () => {
    expect(glassNews(pouring(0.69), pouring(0.7), tea)).toEqual([{ type: 'tea-enough' }]);
    expect(glassNews(pouring(0.7), pouring(0.705), tea)).not.toContainEqual({ type: 'tea-enough' });
  });

  it('넘치면 알리고, 멈춰 있는 잔에는 아무 일도 없다', () => {
    const spilled: Glass = { status: 'spilled' };
    expect(glassNews(pouring(0.99), spilled, tea)).toEqual([{ type: 'tea-spilled' }]);
    expect(glassNews(spilled, spilled, tea)).toEqual([]);
    expect(glassNews(EMPTY_GLASS, EMPTY_GLASS, tea)).toEqual([]);
  });
});

describe('손님이 시키는 것', () => {
  it('비율대로 케이크만, 둘 다, 냉차만 시킨다', () => {
    expect(pickTeaWish(tea, rolling(0.5))).toBe('cake-only');
    expect(pickTeaWish(tea, rolling(0.49, 0.5))).toBe('cake-and-tea');
    expect(pickTeaWish(tea, rolling(0.49, 0.49))).toBe('tea-only');
  });
});
