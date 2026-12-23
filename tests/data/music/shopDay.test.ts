import { describe, expect, it } from 'vitest';
import { parseDrumBars, parseToneBars, songLengthSteps } from '../../../src/audio/notation';
import { SHOP_DAY } from '../../../src/data/music/shopDay';

describe('장사 중 악보', () => {
  it('모든 채널이 8마디이고 칸 수와 음 이름이 맞다', () => {
    expect(songLengthSteps(SHOP_DAY)).toBe(8 * 16);
    for (const channel of Object.values(SHOP_DAY.channels)) {
      const parse = channel.kind === 'tone' ? parseToneBars : parseDrumBars;
      expect(() => parse(channel.bars, SHOP_DAY.stepsPerBar)).not.toThrow();
    }
  });

  it('PLAN.md 6-2의 빠른 템포(140~170 BPM) 안에 있다', () => {
    expect(SHOP_DAY.bpm).toBeGreaterThanOrEqual(140);
    expect(SHOP_DAY.bpm).toBeLessThanOrEqual(170);
  });
});
