import type { Song } from '../../audio/notation';
import { harmonyBelow } from './harmony';
import { BASS_LAYERS, CHORD_PAN, leadLayers, SECOND_VOICE } from './voices';

// 장사 중. PLAN.md 6-2: 슈퍼헥사곤처럼 몰아치되 밝고 귀엽게.
// 하루 종일 들어도 덜 질리게, 8마디짜리 토막들을 이어 붙여 80마디(150 BPM에서 2분 8초)를 돈다.
// 모든 토막이 C장조이고 C나 G로 끝나서, 어느 토막 뒤에 붙여도 자연스럽게 이어진다.
// - 멜로디(펄스 25%): 화음 음을 따라 통통 튀는 8분·16분음표
// - 화음(펄스 12.5%): 16분음표 아르페지오로 쉬지 않고 몰아친다. 멜로디와 높이가 겹쳐서 가리지 않게 작게 깐다
// - 둘째 목소리(펄스 50%): 멜로디를 같은 리듬으로 아래에서 따라 부른다
// - 베이스(삼각파): 8분음표로 근음 옥타브를 오간다
// - 드럼: 매 박 킥, 2·4박 스네어, 8분 하이햇. 토막 끝에 스네어 몰아치기

const ARPEGGIO = {
  C: 'C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6',
  Dm: 'D4 F4 A4 D5 D4 F4 A4 D5 D4 F4 A4 D5 D4 F4 A4 D5',
  Em: 'E4 G4 B4 E5 E4 G4 B4 E5 E4 G4 B4 E5 E4 G4 B4 E5',
  F: 'F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5',
  G: 'G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5',
  Am: 'A4 C5 E5 A5 A4 C5 E5 A5 A4 C5 E5 A5 A4 C5 E5 A5',
  'F–G': 'F4 A4 C5 F5 F4 A4 C5 F5 G4 B4 D5 G5 G4 B4 D5 G5',
} as const;
type Chord = keyof typeof ARPEGGIO;

const BASS: Readonly<Record<Chord, string>> = {
  C: 'C2 - C3 - C2 - C3 - C2 - C3 - C2 - C3 -',
  Dm: 'D2 - D3 - D2 - D3 - D2 - D3 - D2 - D3 -',
  Em: 'E2 - E3 - E2 - E3 - E2 - E3 - E2 - E3 -',
  F: 'F2 - F3 - F2 - F3 - F2 - F3 - F2 - F3 -',
  G: 'G2 - G3 - G2 - G3 - G2 - G3 - G2 - G3 -',
  Am: 'A2 - A3 - A2 - A3 - A2 - A3 - A2 - A3 -',
  'F–G': 'F2 - F3 - F2 - F3 - G2 - G3 - G2 - G3 -',
};

const BEAT = 'K . h . KS . h . K . h . KS . h .';
const FILL = 'K . h . KS . h . K . S S S S S S';
const DRIVING_DRUMS = [BEAT, BEAT, BEAT, BEAT, BEAT, BEAT, BEAT, FILL] as const;

interface Section {
  readonly chords: readonly Chord[];
  readonly melody: readonly string[];
  readonly bass: readonly string[];
  readonly drums: readonly string[];
}

/** 베이스와 드럼이 쉬지 않고 달리는 토막 */
function drivingSection(chords: readonly Chord[], melody: readonly string[]): Section {
  return { chords, melody, bass: chords.map((chord) => BASS[chord]), drums: DRIVING_DRUMS };
}

/** 이 곡의 얼굴이 되는 소절 */
const HOOK = drivingSection(
  ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
  [
    'E4 . G4 . C5 - G4 . E4 . G4 - A4 . G4 .',
    'D4 . G4 . B4 - G4 . D5 - - . B4 . G4 .',
    'C5 . B4 . A4 - E4 . A4 . C5 - E5 - - .',
    'F4 - A4 - C5 - A4 . F4 . G4 . A4 - G4 .',
    'E4 . G4 . C5 - G4 . E5 - D5 . C5 - G4 .',
    'B4 . D5 . G5 - D5 . B4 . D5 - B4 . G4 .',
    'A4 - C5 - F5 - E5 . D5 . C5 . A4 - C5 .',
    'D5 - - . B4 - - . G4 - B4 - D5 - - -',
  ],
);

/** 같은 진행을 위에서 내려오며 답하고 C로 마무리한다 */
const ANSWER = drivingSection(
  ['C', 'G', 'Am', 'F', 'C', 'G', 'F–G', 'C'],
  [
    'E5 . D5 . C5 - G4 . E4 . G4 - C5 . E5 .',
    'D5 . B4 . G4 - D4 . G4 . B4 - D5 . B4 .',
    'C5 . A4 . E4 - A4 . C5 . D5 - E5 - C5 .',
    'A4 . C5 . F5 - C5 . A4 . G4 - F4 - A4 .',
    'G4 . C5 . E5 - C5 . G4 . C5 - E5 - G5 .',
    'D5 - B4 . G4 . B4 - D5 . G5 - D5 . B4 .',
    'A4 . C5 . F5 - C5 . B4 . D5 - G5 - D5 .',
    'E5 - - . C5 - - . G4 - C5 - - - . .',
  ],
);

/** 음을 길게 끌며 위로 올라가 숨통을 틔운다 */
const SOAR = drivingSection(
  ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'],
  [
    'A4 - - C5 - - F5 - - - E5 - D5 - C5 -',
    'B4 - - D5 - - G5 - - - F5 - E5 - D5 -',
    'E5 - - B4 - - G4 - - - B4 - E5 - - -',
    'C5 - - A4 - - E4 - - - A4 - C5 - - -',
    'A4 - - C5 - - F5 - - - G5 - F5 - E5 -',
    'D5 - - B4 - - G4 - - - A4 - B4 - D5 -',
    'C5 - - . E5 - - . G5 - - - E5 - C5 -',
    'D5 . D5 . D5 - B4 . G4 . A4 . B4 . D5 .',
  ],
);

/** 같은 음을 두드리며 몰아친다. 단조로 살짝 어두워져서 가장 슈퍼헥사곤 같은 곳 */
const CHASE = drivingSection(
  ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'G'],
  [
    'A4 A4 . A4 C5 . A4 . E5 - C5 . A4 . E4 .',
    'F4 F4 . F4 A4 . F4 . C5 - A4 . F4 . C4 .',
    'G4 G4 . G4 C5 . G4 . E5 - C5 . G4 . E4 .',
    'G4 G4 . G4 B4 . G4 . D5 - B4 . G4 . D4 .',
    'A4 A4 . A4 C5 . A4 . E5 - D5 . C5 . A4 .',
    'F4 F4 . F4 A4 . C5 . F5 - E5 . C5 . A4 .',
    'G4 . B4 . D5 - B4 . D5 . G5 - D5 . B4 .',
    'G4 A4 B4 C5 D5 - B4 - G4 A4 B4 C5 D5 - - -',
  ],
);

/** 드럼과 베이스를 덜어 한숨 돌린 뒤, 스네어로 쌓아 올려 다시 달린다 */
const BREATHER: Section = {
  chords: ['F', 'Em', 'Dm', 'G', 'F', 'Em', 'F', 'G'],
  melody: [
    'C5 - - - A4 - - - . . . . . . . .',
    'B4 - - - G4 - - - . . . . . . . .',
    'A4 - - - F4 - - - . . . . D4 - F4 -',
    'G4 - - - - - - - . . . . . . . .',
    'C5 - - - F5 - - - E5 - - - C5 - - -',
    'B4 - - - E5 - - - D5 - - - B4 - - -',
    'A4 - C5 - F5 - C5 - A4 - C5 - F5 - - -',
    'G4 - B4 - D5 - G5 - D5 B4 D5 G5 D5 - - -',
  ],
  bass: [
    'F2 - - - - - - - - - - - - - - -',
    'E2 - - - - - - - - - - - - - - -',
    'D2 - - - - - - - - - - - - - - -',
    'G2 - - - - - - - - - - - - - - -',
    BASS.F,
    BASS.Em,
    BASS.F,
    BASS.G,
  ],
  drums: [
    'K . . . h . . . K . . . h . . .',
    'K . . . h . . . K . . . h . . .',
    'K . . . h . . . K . . . h . . .',
    'K . . . h . . . K . . . h . h .',
    'K . h . K . h . K . h . K . h .',
    'K . h . K . h . K . h . K . h .',
    'KS . . . KS . . . KS . S . KS . S .',
    'KS . S . KS . S . KS S S S KS S S S',
  ],
};

/** 셋·셋·둘로 끊어 깡충깡충 뛴다. 다시 돌아온 첫 소절이 앞과 똑같이 흘러가지 않게 그 뒤에 끼운다 */
const HOP = drivingSection(
  ['C', 'Am', 'Dm', 'G', 'Em', 'Am', 'F–G', 'C'],
  [
    'G4 . . G4 . . E4 . G4 . C5 . . . G4 .',
    'A4 . . A4 . . E4 . A4 . C5 . . . A4 .',
    'F4 . . F4 . . D4 . F4 . A4 . . . F4 .',
    'G4 . . G4 . . B4 . D5 - B4 . G4 - - .',
    'B4 . . B4 . . G4 . B4 . E5 . . . B4 .',
    'C5 . . C5 . . A4 . C5 . E5 . . . C5 .',
    'A4 . . C5 . . F5 . B4 . . D5 . . G5 .',
    'E5 . . D5 . . C5 . G4 . C5 - - - . .',
  ],
);

const SECTIONS: readonly Section[] = [
  ...[HOOK, ANSWER, SOAR, CHASE, BREATHER],
  ...[HOOK, HOP, ANSWER, SOAR, CHASE],
];

export const SHOP_DAY: Song = {
  name: '장사 중',
  bpm: 150,
  stepsPerBar: 16,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 0.135,
      layers: leadLayers(3),
      bars: SECTIONS.flatMap(({ melody }) => melody),
    },
    second: {
      ...SECOND_VOICE,
      volume: 0.085,
      bars: SECTIONS.flatMap(({ melody, chords }) =>
        harmonyBelow(
          melody,
          chords.map((chord) => ARPEGGIO[chord]),
        ),
      ),
    },
    arpeggio: {
      kind: 'tone',
      label: '화음',
      wave: 'pulse12',
      volume: 0.08,
      pan: CHORD_PAN,
      bars: SECTIONS.flatMap(({ chords }) => chords.map((chord) => ARPEGGIO[chord])),
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.24,
      layers: BASS_LAYERS,
      bars: SECTIONS.flatMap(({ bass }) => bass),
    },
    drums: {
      kind: 'drum',
      label: '드럼',
      volume: 0.32,
      bars: SECTIONS.flatMap(({ drums }) => drums),
    },
  },
};

/** 마감 임박 때는 같은 곡을 이 템포로 빠르게 친다 */
export const SHOP_DAY_CLOSING_BPM = 180;

export const SHOP_DAY_TEMPOS = [
  { label: '기본', bpm: SHOP_DAY.bpm },
  { label: '마감 임박', bpm: SHOP_DAY_CLOSING_BPM },
] as const;
