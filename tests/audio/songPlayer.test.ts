import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Song } from '../../src/audio/notation';
import { SongPlayer, SongScore } from '../../src/audio/songPlayer';
import type { Tone } from '../../src/audio/synth';

// 진짜 소리 대신 언제 어떤 음을 울리라고 했는지만 적어 둔다.
// 150BPM 16분음표 한 칸은 0.1초
const SONG: Song = {
  name: '시험곡',
  bpm: 150,
  stepsPerBar: 16,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 1,
      bars: ['A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4'],
    },
  },
};
const TICK_MS = 25;

function setUp() {
  const clock = { currentTime: 0 };
  const starts: number[] = [];
  const synth = {
    playTone: ({ startSec }: Tone) => void starts.push(startSec),
    playDrum: () => undefined,
  };
  const player = new SongPlayer(clock, synth, new SongScore(SONG));
  /** 소리 시계와 브라우저 타이머를 같이 흘려보낸다 */
  const run = (seconds: number) => {
    for (let tick = 0; tick < (seconds * 1000) / TICK_MS; tick++) {
      clock.currentTime += TICK_MS / 1000;
      vi.advanceTimersByTime(TICK_MS);
    }
  };
  return { clock, starts, player, run };
}

function gaps(times: readonly number[]): number[] {
  return times.slice(1).map((time, index) => Number((time - (times[index] ?? 0)).toFixed(6)));
}

describe('SongPlayer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('칸마다 박자에 맞춰 울리고, 곡이 끝나면 끊김 없이 처음으로 돌아간다', () => {
    const { starts, player, run } = setUp();
    player.start();
    run(4);
    expect(starts.length).toBeGreaterThan(32);
    expect(new Set(gaps(starts))).toEqual(new Set([0.1]));
  });

  it('재생 중에 템포를 바꾸면 그다음부터 간격이 달라진다', () => {
    const { starts, player, run } = setUp();
    player.start();
    run(1);
    const before = starts.length;
    player.setBpm(300);
    run(1);
    expect(new Set(gaps(starts.slice(before)))).toEqual(new Set([0.05]));
  });

  it('브라우저가 한동안 멈췄다 깨어나도 밀린 음을 한꺼번에 쏟아 내지 않는다', () => {
    const { clock, starts, player, run } = setUp();
    player.start();
    run(1);
    const before = starts.length;
    clock.currentTime += 5;
    run(1);
    const after = starts.slice(before);
    expect(after[0]).toBeGreaterThanOrEqual(6);
    expect(new Set(gaps(after))).toEqual(new Set([0.1]));
  });

  it('멈출 때 여운을 주면 그동안은 계속 울리고 그 뒤에 멈춘다', () => {
    const { clock, starts, player, run } = setUp();
    player.start();
    run(1);
    player.stop(0.5);
    const stopSec = clock.currentTime + 0.5;
    run(2);
    expect(starts.at(-1)).toBeLessThan(stopSec);
    expect(starts.at(-1)).toBeGreaterThan(stopSec - 0.2);
    expect(player.playing).toBe(false);
  });

  it('여운 중에 다시 틀면 처음부터 새로 시작하고 멈추지 않는다', () => {
    const { player, run } = setUp();
    player.start();
    player.stop(0.5);
    player.start();
    run(2);
    expect(player.playing).toBe(true);
  });
});

describe('SongScore', () => {
  it('겹을 준 채널은 원래 음에 이어 늦고 작고 어긋난 음을 같은 방법으로 더 울린다', () => {
    const layered: Song = {
      ...SONG,
      channels: {
        melody: {
          kind: 'tone',
          label: '멜로디',
          wave: 'pulse25',
          volume: 0.2,
          articulation: 'swell',
          layers: [{ delaySteps: 3, semitones: 12, level: 0.5, pan: -0.6 }],
          bars: ['A4 - . . . . . . . . . . . . . .'],
        },
      },
    };
    const played: Tone[] = [];
    const synth = {
      playTone: (tone: Tone) => void played.push(tone),
      playDrum: () => undefined,
    };

    new SongScore(layered).scheduleStep(synth, 0, 2, 150);

    expect(played).toEqual([
      {
        wave: 'pulse25',
        frequencyHz: 440,
        startSec: 2,
        durationSec: 0.2,
        volume: 0.2,
        articulation: 'swell',
      },
      {
        wave: 'pulse25',
        frequencyHz: 880,
        startSec: expect.closeTo(2.3),
        durationSec: 0.2,
        volume: 0.1,
        pan: -0.6,
        articulation: 'swell',
      },
    ]);
  });
});
