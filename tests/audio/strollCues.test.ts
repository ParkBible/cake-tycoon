import { describe, expect, it } from 'vitest';
import { strollCueFor } from '../../src/audio/strollCues';
import { TEA_SHADE_ENDS } from '../../src/data/alley/brewing';
import { HEART_FILL_MS } from '../../src/data/effects';

describe('골목에서 나는 소리', () => {
  it('찻물이 한 단계 짙어질 때마다 더 높은 소리가 난다', () => {
    const pitches = TEA_SHADE_ENDS.slice(1).map((_, index) => {
      return strollCueFor({ type: 'steeped', shade: index + 1 }).semitones ?? 0;
    });
    expect(pitches).toEqual([...new Set(pitches)].sort((a, b) => a - b));
  });

  it('한 번에 맞춘 잔과 다시 맞춘 잔과 못 맞춘 잔은 소리가 다르다', () => {
    const verdicts = ['perfect', 'fine', 'weak', 'bitter'] as const;
    const ids = verdicts.map((verdict) => strollCueFor({ type: 'poured', verdict }).id);
    expect(new Set(ids).size).toBe(verdicts.length);
  });

  it('하트가 차는 소리는 그림에서 하트가 찰 때 난다', () => {
    const cue = strollCueFor({ type: 'befriended', friend: 'deokbae', count: 1 });
    expect(cue).toEqual({ id: 'heart', delaySec: HEART_FILL_MS / 1000 });
  });
});
