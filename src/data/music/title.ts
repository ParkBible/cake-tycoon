import type { Song } from '../../audio/notation';
import { harmonyBelow } from './harmony';
import { BASS_LAYERS, CHORD_PAN, leadLayers, SECOND_VOICE } from './voices';

// 타이틀 (케이크타이쿤의 테마곡). PLAN.md 6-2: 귀엽고 밝은 공주풍.
// 한 박을 셋으로 나눠서(한 마디 12칸) 무도회 춤곡처럼 통통 구른다.
// G장조. A는 결혼식에서 자주 듣는 캐논 진행, B는 한 번 위로 올라갔다가 D(딸림화음)에서 첫 마디로 돌아간다.
// 엔딩에서 이 멜로디를 그대로 느리게 다시 부르고(reunion.ts), 쓸쓸한 곡에는 첫 소절이 스친다(lonely.ts).
// 그래서 멜로디를 고치면 두 곡도 같이 바뀐다. lonely.ts는 그 소절에 맞춘 베이스도 손봐야 한다

/** 엔딩 곡도 같은 진행 위에 반주만 다르게 깐다. 멜로디와 순서가 같다 */
export const THEME_CHORDS = [
  ...['G', 'D', 'Em', 'Bm', 'C', 'G', 'Am', 'D'],
  ...['G', 'D', 'Em', 'Bm', 'C', 'G', 'C–D', 'G'],
  ...['C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'Am–D'],
] as const;
export type ThemeChord = (typeof THEME_CHORDS)[number];

const THEME_OPENING = [
  'B4 - - D5 - B4 G4 - - D4 - -', // G
  'A4 - - B4 - A4 F#4 - - D4 - -', // D
  'G4 - - A4 - G4 E4 - - B3 - -', // Em
  'F#4 - - G4 - F#4 D4 - - . . .', // Bm
  'E4 - G4 C5 - B4 C5 - - G4 - -', // C
  'D4 - G4 B4 - A4 B4 - - G4 - -', // G
] as const;

export const THEME_MELODY: readonly string[] = [
  ...THEME_OPENING,
  'C5 - B4 A4 - G4 A4 - B4 C5 - -', // Am
  'B4 - A4 F#4 - E4 D4 - - . . .', // D
  ...THEME_OPENING,
  'C5 - B4 A4 - G4 F#4 - G4 A4 - -', // C–D
  'G4 - - B4 - D5 G5 - - - - -', // G
  'E5 - D5 C5 - B4 C5 - - G4 - -', // C
  'D5 - C5 A4 - F#4 A4 - - D5 - -', // D
  'D5 - - B4 - A4 F#4 - - B4 - -', // Bm
  'G4 - A4 B4 - - E4 - F#4 G4 - -', // Em
  'E4 - G4 C5 - - C5 - D5 E5 - -', // C
  'D5 - C5 A4 - - A4 - B4 C5 - -', // D
  'B4 - - G4 - A4 B4 - D5 G5 - -', // G
  'E5 - D5 C5 - A4 D5 - - - - -', // Am–D
];

const CHORD_BARS: Readonly<Record<ThemeChord, string>> = {
  G: 'G4 . B4 D5 . B4 G4 . B4 D5 . B4',
  D: 'F#4 . A4 D5 . A4 F#4 . A4 D5 . A4',
  Em: 'G4 . B4 E5 . B4 G4 . B4 E5 . B4',
  Bm: 'F#4 . B4 D5 . B4 F#4 . B4 D5 . B4',
  C: 'G4 . C5 E5 . C5 G4 . C5 E5 . C5',
  Am: 'A4 . C5 E5 . C5 A4 . C5 E5 . C5',
  'C–D': 'G4 . C5 E5 . C5 F#4 . A4 D5 . A4',
  'Am–D': 'A4 . C5 E5 . C5 F#4 . A4 D5 . A4',
};

const BASS_BARS: Readonly<Record<ThemeChord, string>> = {
  G: 'G2 - . D3 - . G2 - . D3 - .',
  D: 'F#2 - . D3 - . F#2 - . D3 - .',
  Em: 'E2 - . B2 - . E2 - . B2 - .',
  Bm: 'B2 - . F#2 - . B2 - . F#2 - .',
  C: 'C3 - . G2 - . C3 - . G2 - .',
  Am: 'A2 - . E2 - . A2 - . E2 - .',
  'C–D': 'C3 - . G2 - . D3 - . A2 - .',
  'Am–D': 'A2 - . E2 - . D3 - . A2 - .',
};

const BEAT = 'K . h S . h K . h S . h';
const FILL = 'K . h S . h K . S S S S';
const EIGHT_BARS_OF_DRUMS = [BEAT, BEAT, BEAT, BEAT, BEAT, BEAT, BEAT, FILL] as const;

export const TITLE: Song = {
  name: '타이틀',
  bpm: 126,
  stepsPerBar: 12,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 0.13,
      layers: leadLayers(2),
      bars: THEME_MELODY,
    },
    second: {
      ...SECOND_VOICE,
      volume: 0.09,
      bars: harmonyBelow(
        THEME_MELODY,
        THEME_CHORDS.map((chord) => CHORD_BARS[chord]),
      ),
    },
    chords: {
      kind: 'tone',
      label: '화음',
      wave: 'pulse12',
      volume: 0.1,
      pan: CHORD_PAN,
      bars: THEME_CHORDS.map((chord) => CHORD_BARS[chord]),
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.28,
      layers: BASS_LAYERS,
      bars: THEME_CHORDS.map((chord) => BASS_BARS[chord]),
    },
    drums: {
      kind: 'drum',
      label: '드럼',
      volume: 0.22,
      bars: [...EIGHT_BARS_OF_DRUMS, ...EIGHT_BARS_OF_DRUMS, ...EIGHT_BARS_OF_DRUMS],
    },
  },
};
