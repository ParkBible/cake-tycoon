import { describe, expect, it } from 'vitest';
import {
  parseDrumBars,
  parseToneBars,
  songLengthSteps,
  stepDurationSec,
  type Song,
  type ToneEvent,
} from '../../../src/audio/notation';
import { PLAYLIST } from '../../../src/data/music/playlist';
import { REUNION } from '../../../src/data/music/reunion';
import { TITLE } from '../../../src/data/music/title';

const SONGS = PLAYLIST.map(({ song }) => song);

function toneEvents(song: Song): Map<string, ToneEvent[]> {
  return new Map(
    Object.entries(song.channels).flatMap(([id, channel]) =>
      channel.kind === 'tone' ? [[id, parseToneBars(channel.bars, song.stepsPerBar)] as const] : [],
    ),
  );
}

function overlapSteps(a: ToneEvent, b: ToneEvent): number {
  return Math.min(a.step + a.length, b.step + b.length) - Math.max(a.step, b.step);
}

function semitonesBetween(a: ToneEvent, b: ToneEvent): number {
  return Math.abs(Math.round(12 * Math.log2(a.frequency / b.frequency)));
}

/** 같이 울리면 귀에 거슬리는 간격. 반음, 장7도, 단9도 */
const HARSH_INTERVALS = [1, 11, 13];
/** 이보다 짧게 스치는 것은 지나가는 음이라 괜찮다 */
const MIN_CLASH_STEPS = 2;

describe('재생 목록', () => {
  it('곡 이름이 서로 달라서 음악 듣기 화면에서 헷갈리지 않는다', () => {
    expect(new Set(SONGS.map(({ name }) => name)).size).toBe(SONGS.length);
  });

  it.each(SONGS)('$name: 채널마다 마디 수가 같고 칸 수와 음 이름이 맞다', (song) => {
    expect(() => songLengthSteps(song)).not.toThrow();
    for (const channel of Object.values(song.channels)) {
      const parse = channel.kind === 'tone' ? parseToneBars : parseDrumBars;
      expect(() => parse(channel.bars, song.stepsPerBar)).not.toThrow();
    }
  });

  it.each(SONGS)('$name: 금방 되풀이되지 않게 한 바퀴가 30초를 넘는다', (song) => {
    const loopSec = songLengthSteps(song) * stepDurationSec(song.bpm, song.stepsPerBar);
    expect(loopSec).toBeGreaterThan(30);
  });

  it.each(SONGS)('$name: 멜로디가 반주와 거슬리게 부딪힌 채로 길게 울리지 않는다', (song) => {
    const { melody = [], ...accompaniment } = Object.fromEntries(toneEvents(song));
    expect(melody.length).toBeGreaterThan(0);
    const clashes = Object.entries(accompaniment).flatMap(([id, events]) =>
      melody.flatMap((note) =>
        events
          .filter((event) => overlapSteps(note, event) >= MIN_CLASH_STEPS)
          .filter((event) => HARSH_INTERVALS.includes(semitonesBetween(note, event)))
          .map((event) => `${Math.floor(event.step / song.stepsPerBar) + 1}마디 ${id}`),
      ),
    );
    expect(clashes).toEqual([]);
  });
});

describe('다시 만난 날 (엔딩)', () => {
  it('타이틀과 같은 멜로디를 훨씬 느리게, 드럼 없이 부른다', () => {
    expect(REUNION.channels.melody?.bars).toEqual(TITLE.channels.melody?.bars);
    expect(REUNION.bpm).toBeLessThan(TITLE.bpm * 0.7);
    expect(Object.values(REUNION.channels).some(({ kind }) => kind === 'drum')).toBe(false);
  });
});
