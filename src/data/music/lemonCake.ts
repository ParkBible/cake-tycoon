import type { Song } from '../../audio/notation';

const CHORD_BARS = {
  D: 'D4 - F#4 - A4 - F#4 - D4 - F#4 - A4 - F#4 -',
  A: 'C#4 - E4 - A4 - E4 - C#4 - E4 - A4 - E4 -',
  Bm: 'D4 - F#4 - B4 - F#4 - D4 - F#4 - B4 - F#4 -',
  G: 'D4 - G4 - B4 - G4 - D4 - G4 - B4 - G4 -',
  'F#m': 'C#4 - F#4 - A4 - F#4 - C#4 - F#4 - A4 - F#4 -',
  Em: 'E4 - G4 - B4 - G4 - E4 - G4 - B4 - G4 -',
} as const;
type Chord = keyof typeof CHORD_BARS;

const BASS_BARS: Readonly<Record<Chord, string>> = {
  D: 'D3 - - - . . D3 - A2 - - - . . A2 -',
  A: 'A2 - - - . . A2 - E3 - - - . . E3 -',
  Bm: 'B2 - - - . . B2 - F#2 - - - . . F#2 -',
  G: 'G2 - - - . . G2 - D3 - - - . . D3 -',
  'F#m': 'F#2 - - - . . F#2 - C#3 - - - . . C#3 -',
  Em: 'E2 - - - . . E2 - B2 - - - . . B2 -',
};

const CHORDS: readonly Chord[] = [
  ...(['D', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'] as const),
  ...(['G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'A'] as const),
];
const BEAT = 'K . h . S . h . K . h . S . h .';

/**
 * 레몬 파운드 케이크. 인트로에서 민구가 케이크를 한 입 먹는 순간부터 처음 가게 이름을 지을 때까지 흐른다.
 * 느린 단조(lonely.ts) 바로 뒤에 이어지므로, D장조에서 화음을 밟고 뛰어오르는 멜로디로 창문이 열리듯 밝힌다.
 */
export const LEMON_CAKE: Song = {
  name: '레몬 파운드 케이크',
  bpm: 112,
  stepsPerBar: 16,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 0.12,
      bars: [
        'F#5 . A5 . D6 - - - C#6 - D6 - A5 - - -', // D
        'B5 . D6 . G5 - - - A5 - B5 - D5 - - -', // G
        'F#5 . A5 . D6 - - - E6 - F#6 - D6 - - -', // D
        'E6 - - C#6 - - A5 - - - . . A5 - B5 -', // A
        'D6 . B5 . F#5 - - - F#5 - A5 - B5 - - -', // Bm
        'B5 . G5 . D5 - - - D5 - G5 - B5 - - -', // G
        'A5 - B5 - C#6 - D6 - E6 - - - C#6 - A5 -', // A
        'D6 - - - - - - - . . . . A5 - - -', // D
        'G5 - B5 - D6 - - - B5 - D6 - G6 - - -', // G
        'E6 - C#6 - A5 - - - A5 - C#6 - E6 - - -', // A
        'C#6 - A5 - F#5 - - - F#5 - A5 - C#6 - - -', // F#m
        'D6 - - - C#6 - B5 - F#5 - - - - - . .', // Bm
        'G5 - B5 - E6 - - - D6 - B5 - G5 - - -', // Em
        'A5 - C#6 - E6 - - - D6 - C#6 - A5 - - -', // A
        'D6 - - - F#6 - - - D6 - - - A5 - - -', // D
        'B5 - - - C#6 - - - E6 - - - C#6 - - -', // A
      ],
    },
    chords: {
      kind: 'tone',
      label: '화음',
      wave: 'pulse12',
      volume: 0.09,
      bars: CHORDS.map((chord) => CHORD_BARS[chord]),
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.31,
      bars: CHORDS.map((chord) => BASS_BARS[chord]),
    },
    drums: {
      kind: 'drum',
      label: '드럼',
      volume: 0.18,
      bars: CHORDS.map(() => BEAT),
    },
  },
};
