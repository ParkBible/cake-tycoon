import { describe, expect, it } from 'vitest';
import { scheduleSfx, sfxDurationSec, type Sfx } from '../../src/audio/sfx';

const SFX: Sfx = {
  label: '시험',
  stepSec: 0.1,
  tracks: [
    { kind: 'tone', wave: 'pulse25', volume: 0.5, steps: 'A4 . A5 -' },
    { kind: 'drum', volume: 0.3, steps: '. KS' },
  ],
};

function schedule(semitones?: number) {
  const tones: unknown[][] = [];
  const drums: unknown[][] = [];
  const player = {
    playTone: (...args: unknown[]) => void tones.push(args),
    playDrum: (...args: unknown[]) => void drums.push(args),
  };
  scheduleSfx(player, SFX, 2, semitones);
  return { tones, drums };
}

describe('scheduleSfx', () => {
  it('시작 시각부터 칸 길이대로 음과 드럼을 예약한다', () => {
    const { tones, drums } = schedule();
    expect(tones).toEqual([
      ['pulse25', 440, 2, 0.1, 0.5],
      ['pulse25', 880, 2.2, 0.2, 0.5],
    ]);
    expect(drums).toEqual([
      ['K', 2.1, 0.3],
      ['S', 2.1, 0.3],
    ]);
  });

  it('반음 12개를 올리면 한 옥타브 높게 울린다', () => {
    const { tones } = schedule(12);
    expect(tones.map(([, hz]) => hz)).toEqual([880, 1760]);
  });
});

describe('sfxDurationSec', () => {
  it('가장 긴 줄에 맞춘다', () => {
    expect(sfxDurationSec(SFX)).toBeCloseTo(0.4);
  });
});
