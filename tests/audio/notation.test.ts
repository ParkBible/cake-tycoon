import { describe, expect, it } from 'vitest';
import {
  isNoteStart,
  noteToFrequency,
  noteToSemitones,
  parseDrumBars,
  parseToneBars,
  semitonesToNote,
  songLengthSteps,
  stepDurationSec,
  type Song,
} from '../../src/audio/notation';

describe('noteToFrequency', () => {
  it('A4는 440Hz이고 한 옥타브 오르면 두 배가 된다', () => {
    expect(noteToFrequency('A4')).toBe(440);
    expect(noteToFrequency('A5')).toBe(880);
    expect(noteToFrequency('A3')).toBe(220);
  });

  it('가온 도(C4)는 약 261.63Hz, 반음 올린 C#4는 약 277.18Hz', () => {
    expect(noteToFrequency('C4')).toBeCloseTo(261.63, 2);
    expect(noteToFrequency('C#4')).toBeCloseTo(277.18, 2);
  });

  it('모르는 음 이름이면 에러를 낸다', () => {
    expect(() => noteToFrequency('H4')).toThrow();
    expect(() => noteToFrequency('C')).toThrow();
  });
});

describe('semitonesToNote', () => {
  it('A4에서 센 반음 수를 음 이름으로 되돌린다', () => {
    for (const name of ['A4', 'C5', 'B4', 'C4', 'B3', 'F#2', 'G#6']) {
      expect(semitonesToNote(noteToSemitones(name))).toBe(name);
    }
  });
});

describe('isNoteStart', () => {
  it('새 음만 참이고, 이어지는 칸과 쉼은 아니다', () => {
    expect(['C4', '-', '.'].map(isNoteStart)).toEqual([true, false, false]);
  });
});

describe('parseToneBars', () => {
  it("'-'는 앞 음을 늘리고 '.'은 쉰다", () => {
    const events = parseToneBars(['A4 - . C5'], 4);
    expect(events).toEqual([
      { step: 0, length: 2, frequency: 440 },
      { step: 3, length: 1, frequency: noteToFrequency('C5') },
    ]);
  });

  it("쉼 뒤의 '-'는 음을 되살리지 않는다", () => {
    expect(parseToneBars(['A4 . - .'], 4)).toEqual([{ step: 0, length: 1, frequency: 440 }]);
  });

  it('여러 마디를 이어서 칸 번호를 매긴다', () => {
    const events = parseToneBars(['A4 . . .', '. A4 . .'], 4);
    expect(events.map((event) => event.step)).toEqual([0, 5]);
  });

  it('마디 칸 수가 틀리면 몇 번째 마디인지 알려 준다', () => {
    expect(() => parseToneBars(['A4 . .'], 4)).toThrow('0번째 마디');
  });
});

describe('parseDrumBars', () => {
  it('한 칸에 여러 드럼을 붙여 쓸 수 있다', () => {
    expect(parseDrumBars(['KS . h .'], 4)).toEqual([
      { step: 0, drums: ['K', 'S'] },
      { step: 2, drums: ['h'] },
    ]);
  });

  it('모르는 드럼 글자면 에러를 낸다', () => {
    expect(() => parseDrumBars(['X . . .'], 4)).toThrow();
  });
});

describe('songLengthSteps / stepDurationSec', () => {
  const song: Song = {
    name: 't',
    bpm: 150,
    stepsPerBar: 16,
    channels: {
      a: { kind: 'tone', label: 'a', wave: 'pulse25', volume: 1, bars: ['x', 'y'] },
      b: { kind: 'drum', label: 'b', volume: 1, bars: ['x', 'y'] },
    },
  };

  it('한 바퀴 칸 수 = 마디 수 × 마디 칸 수', () => {
    expect(songLengthSteps(song)).toBe(32);
  });

  it('채널마다 마디 수가 다르면 에러를 낸다', () => {
    const broken: Song = {
      ...song,
      channels: { ...song.channels, b: { kind: 'drum', label: 'b', volume: 1, bars: ['x'] } },
    };
    expect(() => songLengthSteps(broken)).toThrow();
  });

  it('150BPM 16분음표 한 칸은 0.1초', () => {
    expect(stepDurationSec(150, 16)).toBeCloseTo(0.1);
  });
});
