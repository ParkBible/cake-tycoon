import type { Song } from '../../audio/notation';
import { harmonyBelow } from './harmony';
import { BASS_LAYERS, CHORD_PAN, leadLayers, SECOND_VOICE } from './voices';

const CHORD_BARS = {
  Fmaj7: 'F4 - A4 - C5 - E5 - C5 - A4 - C5 - A4 -',
  Em7: 'E4 - G4 - B4 - D5 - B4 - G4 - B4 - G4 -',
  'Dm7–G7': 'D4 - F4 - A4 - C5 - B4 - G4 - F4 - G4 -',
  Cmaj7: 'E4 - G4 - B4 - C5 - B4 - G4 - B4 - G4 -',
  C: 'E4 - G4 - C5 - E5 - C5 - G4 - C5 - G4 -',
  Am7: 'E4 - A4 - C5 - G4 - E4 - A4 - C5 - A4 -',
  Dm7: 'D4 - F4 - A4 - C5 - A4 - F4 - A4 - F4 -',
  G7: 'D4 - F4 - G4 - B4 - G4 - F4 - G4 - F4 -',
} as const;
type Chord = keyof typeof CHORD_BARS;

/** 앞 박을 길게 누르고 살짝 당겨 치는 보사노바 베이스 */
const BASS_BARS: Readonly<Record<Chord, string>> = {
  Fmaj7: 'F2 - - - - - C3 - C3 - - - - - F2 -',
  Em7: 'E2 - - - - - B2 - B2 - - - - - E2 -',
  'Dm7–G7': 'D3 - - - - - A2 - G2 - - - - - D3 -',
  Cmaj7: 'C3 - - - - - G2 - G2 - - - - - C3 -',
  C: 'C3 - - - - - G2 - G2 - - - - - C3 -',
  Am7: 'A2 - - - - - E2 - E2 - - - - - A2 -',
  Dm7: 'D3 - - - - - A2 - A2 - - - - - D3 -',
  G7: 'G2 - - - - - D3 - D3 - - - - - G2 -',
};

const MELODY = [
  'C5 - - A4 - - E4 - - - . . E4 - G4 -', // Fmaj7
  'B4 - - G4 - - D4 - - - . . D4 - E4 -', // Em7
  'A4 - - F4 - - D4 - F4 - - D4 - - D4 -', // Dm7–G7
  'E4 - - - - - . . G4 - - A4 - - B4 -', // Cmaj7
  'C5 - - A4 - - E5 - - - . . D5 - C5 -', // Fmaj7
  'B4 - - G4 - - D5 - - - . . B4 - G4 -', // Em7
  'A4 - - C5 - - F4 - B4 - - A4 - - G4 -', // Dm7–G7
  'G4 - - - E4 - - - C4 - - - . . . .', // C
  'E4 - A4 - C5 - - - B4 - A4 - - - . .', // Am7
  'D4 - G4 - B4 - - - A4 - G4 - - - . .', // Em7
  'C4 - F4 - A4 - - - G4 - F4 - - - . .', // Fmaj7
  'G4 - - E4 - - C4 - - - . . E4 - G4 -', // C
  'A4 - C5 - E5 - - - D5 - C5 - - - . .', // Am7
  'B4 - D5 - G4 - - - A4 - B4 - - - . .', // Em7
  'C5 - - A4 - - F4 - - - A4 - C5 - - -', // Dm7
  'B4 - - - - - D4 - G4 - - A4 - - B4 -', // G7
] as const;

const CHORDS: readonly Chord[] = [
  ...(['Fmaj7', 'Em7', 'Dm7–G7', 'Cmaj7', 'Fmaj7', 'Em7', 'Dm7–G7', 'C'] as const),
  ...(['Am7', 'Em7', 'Fmaj7', 'C', 'Am7', 'Em7', 'Dm7', 'G7'] as const),
];
const BEAT = 'K . h . h . K . h . h . S . h .';

/**
 * 정산·상점·날짜 고르기처럼 장사하지 않는 동안 흐른다. 빠른 장사 곡을 들은 귀를 쉬게 하는 느긋한 곡 (PLAN.md 9장).
 * 장사 곡과 같은 C장조라 하루가 끝나고 넘어와도 튀지 않는다. 7화음과 보사노바 베이스로 카페처럼 만든다.
 */
export const MENU: Song = {
  name: '정산·상점',
  bpm: 92,
  stepsPerBar: 16,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 0.11,
      layers: leadLayers(3),
      bars: MELODY,
    },
    second: {
      ...SECOND_VOICE,
      volume: 0.07,
      bars: harmonyBelow(
        MELODY,
        CHORDS.map((chord) => CHORD_BARS[chord]),
      ),
    },
    chords: {
      kind: 'tone',
      label: '화음',
      wave: 'pulse12',
      volume: 0.09,
      pan: CHORD_PAN,
      bars: CHORDS.map((chord) => CHORD_BARS[chord]),
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.28,
      layers: BASS_LAYERS,
      bars: CHORDS.map((chord) => BASS_BARS[chord]),
    },
    drums: {
      kind: 'drum',
      label: '드럼',
      volume: 0.14,
      bars: CHORDS.map(() => BEAT),
    },
  },
};
