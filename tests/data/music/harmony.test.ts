import { describe, expect, it } from 'vitest';
import { parseToneBars } from '../../../src/audio/notation';
import { harmonyBelow } from '../../../src/data/music/harmony';
import { PLAYLIST } from '../../../src/data/music/playlist';

const C_CHORD = 'C4 E4 G4 C4 C4 E4 G4 C4';
const C_THEN_G = 'C4 E4 G4 C4 G4 B4 D5 G4';

describe('harmonyBelow', () => {
  it('멜로디 바로 아래의 화음 음을 고른다', () => {
    expect(harmonyBelow(['C5 . G4 . E4 . C4 .'], [C_CHORD])).toEqual(['G4 . E4 . C4 . G3 .']);
  });

  it('화음에 없는 음에도 너무 가깝지 않은 화음 음을 붙인다', () => {
    // D5 아래로 C5는 두 반음밖에 안 떨어져서 G4로 내려간다
    expect(harmonyBelow(['D5 - - - F4 - - -'], [C_CHORD])).toEqual(['G4 - - - C4 - - -']);
  });

  it('한 마디에서 화음이 바뀌면 뒤쪽 반은 새 화음을 따른다', () => {
    expect(harmonyBelow(['G4 . . . G4 . . .'], [C_THEN_G])).toEqual(['E4 . . . D4 . . .']);
  });

  it('화음 악보의 마디 수가 모자라면 에러를 낸다', () => {
    expect(() => harmonyBelow(['C5 . . .', '. C5 . .'], ['C4 E4 G4 C4'])).toThrow();
  });

  const songs = PLAYLIST.map(({ song }) => song).filter(({ channels }) => channels.duet);
  it.each(songs)('$name: 멜로디와 한 옥타브 넘게 벌어지지 않고 늘 아래에 있다', (song) => {
    const notesOf = (id: string) => {
      const channel = song.channels[id];
      return channel?.kind === 'tone' ? parseToneBars(channel.bars, song.stepsPerBar) : [];
    };
    const duet = notesOf('duet');
    const gaps = notesOf('melody').map(({ frequency }, index) =>
      Math.round(12 * Math.log2(frequency / (duet[index]?.frequency ?? 0))),
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(3);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(12);
  });
});
