import { describe, expect, it } from 'vitest';
import { scheduleSfx, sfxDurationSec, type Sfx } from '../../src/audio/sfx';
import type { Tone } from '../../src/audio/synth';

const SFX: Sfx = {
  label: '시험',
  stepSec: 0.1,
  tracks: [
    { kind: 'tone', wave: 'pulse25', volume: 0.5, steps: 'A4 . A5 -' },
    { kind: 'drum', volume: 0.3, steps: '. KS' },
  ],
};

function schedule(semitones?: number) {
  const tones: Tone[] = [];
  const drums: unknown[][] = [];
  const player = {
    playTone: (tone: Tone) => void tones.push(tone),
    playDrum: (...args: unknown[]) => void drums.push(args),
  };
  scheduleSfx(player, SFX, 2, semitones);
  return { tones, drums };
}

describe('scheduleSfx', () => {
  it('시작 시각부터 칸 길이대로 음과 드럼을 예약한다', () => {
    const { tones, drums } = schedule();
    expect(tones).toEqual([
      { wave: 'pulse25', frequencyHz: 440, startSec: 2, durationSec: 0.1, volume: 0.5 },
      { wave: 'pulse25', frequencyHz: 880, startSec: 2.2, durationSec: 0.2, volume: 0.5 },
    ]);
    expect(drums).toEqual([
      ['K', 2.1, 0.3],
      ['S', 2.1, 0.3],
    ]);
  });

  it('반음 12개를 올리면 한 옥타브 높게 울린다', () => {
    const { tones } = schedule(12);
    expect(tones.map(({ frequencyHz }) => frequencyHz)).toEqual([880, 1760]);
  });
});

describe('sfxDurationSec', () => {
  it('가장 긴 줄에 맞춘다', () => {
    expect(sfxDurationSec(SFX)).toBeCloseTo(0.4);
  });
});
