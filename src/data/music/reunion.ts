import type { Song } from '../../audio/notation';
import { THEME_CHORDS, THEME_MELODY, type ThemeChord } from './title';
import { harmonyBelow } from './harmony';
import { BASS_VOICE, CHORD_VOICE, DUET_VOICE, echoOf } from './voices';

// 엔딩에서 다온이 돌아온 뒤. 타이틀의 멜로디와 화음 진행을 그대로 쓰고 반주만 바꾼다.
// 드럼을 빼고, 둥근 펄스 50% 멜로디 사이로 셋잇단음을 오르골처럼 작게 흘리고, 베이스는 길게 눌러 따뜻하게 만든다.

/** lonely.ts는 타이틀 멜로디가 스치는 동안 이 오르골을 미리 들려준다 */
export const FLOWING_BARS: Readonly<Record<ThemeChord, string>> = {
  G: 'G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 D5 B4',
  D: 'F#4 A4 D5 F#5 D5 A4 F#4 A4 D5 F#5 D5 A4',
  Em: 'E4 G4 B4 E5 B4 G4 E4 G4 B4 E5 B4 G4',
  Bm: 'D4 F#4 B4 D5 B4 F#4 D4 F#4 B4 D5 B4 F#4',
  C: 'E4 G4 C5 E5 C5 G4 E4 G4 C5 E5 C5 G4',
  Am: 'E4 A4 C5 E5 C5 A4 E4 A4 C5 E5 C5 A4',
  'C–D': 'E4 G4 C5 E5 C5 G4 F#4 A4 D5 F#5 D5 A4',
  'Am–D': 'E4 A4 C5 E5 C5 A4 F#4 A4 D5 F#5 D5 A4',
};

const LONG_BASS_BARS: Readonly<Record<ThemeChord, string>> = {
  G: 'G2 - - - - - D3 - - - - -',
  D: 'F#2 - - - - - D3 - - - - -',
  Em: 'E2 - - - - - B2 - - - - -',
  Bm: 'B2 - - - - - F#2 - - - - -',
  C: 'C3 - - - - - G2 - - - - -',
  Am: 'A2 - - - - - E2 - - - - -',
  'C–D': 'C3 - - - - - D3 - - - - -',
  'Am–D': 'A2 - - - - - D3 - - - - -',
};

const STEPS_PER_BAR = 12;
const MUSIC_BOX_BARS = THEME_CHORDS.map((chord) => FLOWING_BARS[chord]);

export const REUNION: Song = {
  name: '다시 만난 날',
  bpm: 76,
  stepsPerBar: STEPS_PER_BAR,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse50',
      layers: [echoOf(STEPS_PER_BAR)],
      volume: 0.13,
      bars: THEME_MELODY,
    },
    duet: {
      ...DUET_VOICE,
      volume: 0.08,
      bars: harmonyBelow(THEME_MELODY, MUSIC_BOX_BARS),
    },
    musicBox: {
      ...CHORD_VOICE,
      label: '오르골',
      volume: 0.08,
      bars: MUSIC_BOX_BARS,
    },
    bass: {
      ...BASS_VOICE,
      volume: 0.28,
      bars: THEME_CHORDS.map((chord) => LONG_BASS_BARS[chord]),
    },
  },
};
