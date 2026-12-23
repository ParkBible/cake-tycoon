import { describe, expect, it } from 'vitest';
import { songLengthSteps, stepDurationSec } from '../../../src/audio/notation';
import { SHOP_DAY, SHOP_DAY_CLOSING_BPM } from '../../../src/data/music/shopDay';

describe('장사 중 악보', () => {
  it('PLAN.md 6-2의 빠른 템포(140~170 BPM) 안에 있고, 마감이 다가오면 더 빨라진다', () => {
    expect(SHOP_DAY.bpm).toBeGreaterThanOrEqual(140);
    expect(SHOP_DAY.bpm).toBeLessThanOrEqual(170);
    expect(SHOP_DAY_CLOSING_BPM).toBeGreaterThan(SHOP_DAY.bpm);
  });

  it('하루 종일 들어도 덜 피곤하게, PLAN.md 9장대로 2~3분에 한 바퀴를 돈다', () => {
    const loopSec = songLengthSteps(SHOP_DAY) * stepDurationSec(SHOP_DAY.bpm, SHOP_DAY.stepsPerBar);
    expect(loopSec).toBeGreaterThanOrEqual(120);
    expect(loopSec).toBeLessThanOrEqual(180);
  });
});
