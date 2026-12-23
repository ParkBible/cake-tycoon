import { describe, expect, it } from 'vitest';
import { BASE_KITCHEN } from '../../src/data/kitchen';
import { DECORATIONS, decorationsAt, UPGRADES } from '../../src/data/upgrades';

describe('UPGRADES', () => {
  it('오븐 속도 설명에 적힌 시간이 실제 굽는 시간과 같다', () => {
    let bakeMs = BASE_KITCHEN.bakeMs;
    for (const { description, effect } of UPGRADES['oven-speed']) {
      const faster = effect.bakeMs ?? bakeMs;
      expect(description).toBe(`굽는 시간 ${bakeMs / 1000}초 → ${faster / 1000}초`);
      bakeMs = faster;
    }
  });

  it('뒤 단계일수록 비싸다', () => {
    for (const steps of Object.values(UPGRADES)) {
      const costs = steps.map((step) => step.cost);
      expect(costs).toEqual([...costs].sort((a, b) => a - b));
    }
  });

  it('꾸미기 단계마다 가게에 놓이는 것이 하나씩 있다', () => {
    expect(DECORATIONS).toHaveLength(UPGRADES.decor.length);
  });

  it('꾸미기는 산 단계만큼 순서대로 놓인다', () => {
    expect(decorationsAt(0)).toEqual([]);
    expect(decorationsAt(1)).toEqual(['heart-pot']);
    expect(decorationsAt(2)).toEqual(['heart-pot', 'chandelier']);
  });
});
