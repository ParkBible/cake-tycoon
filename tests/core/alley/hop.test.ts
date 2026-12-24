import { describe, expect, it } from 'vitest';
import { hopHeight } from '../../../src/core/alley/hop';

describe('폴짝 뛴 높이', () => {
  it('땅에서 떠올라 한가운데에서 가장 높고 다시 땅에 닿는다', () => {
    expect([0, 0.5, 1].map((progress) => hopHeight(progress, 20))).toEqual([0, 20, 0]);
  });

  it('올라간 만큼 똑같이 내려온다', () => {
    expect(hopHeight(0.2, 20)).toBeCloseTo(hopHeight(0.8, 20));
  });
});
