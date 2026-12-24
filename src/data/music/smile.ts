import type { Song } from '../../audio/notation';
import { BASS_VOICE, CHORD_VOICE, echoOf, MUSIC_BOX_VOICE } from './voices';

const STEPS_PER_BAR = 12;
const REST_BAR = '. . . . . . . . . . . .';

// 한 마디가 세 박인 왈츠다. 베이스가 첫 박을, 화음이 둘째와 셋째 박을 짧게 짚는다
const first = (note: string): string => `${note} - - . . . . . . . . .`;
const pah = (note: string): string => `. . . . ${note} - . . ${note} - . .`;

/** 가운데의 장조 여덟 마디만 빼고 여덟 마디마다 똑같이 시작해서, 웃는 얼굴이 자꾸 돌아오는 것처럼 들린다 */
const GREETING = [
  'A4 - - - C5 - - - A4 - B4 -', // Am
  'E5 - - - - - D#5 - E5 - - -', // Am
  'F5 - - - D5 - - - A4 - - -', // Dm
] as const;

/**
 * 웃는 얼굴의 악당이 나올 때 흐르는 곡. A단조 왈츠.
 * 태엽 오르골처럼 귀엽게 시작하지만 음이 반 칸씩 미끄러지고(E-D#-E), 화음은 쉬는 자리에서도 풀리지 않는다.
 * 가운데에서 잠깐 환한 C장조로 상냥하게 웃다가 끝에서 다시 어두워진다. 높고 날카로운 음은 쓰지 않는다
 */
export const SMILE: Song = {
  name: '한결같은 미소',
  bpm: 138,
  stepsPerBar: STEPS_PER_BAR,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse50',
      volume: 0.16,
      layers: [echoOf(STEPS_PER_BAR)],
      bars: [
        ...GREETING,
        'C5 - - - - - B4 - C5 - - -', // Am
        'A4 - - - C5 - - - F5 - - -', // F
        'E5 - - - C5 - - - A4 - - -', // Am
        'D#5 - - - F#4 - - - A4 - - -', // B7
        'G#4 - - - - - - - . . . .', // E7
        ...GREETING,
        'E5 - - - C5 - - - A4 - - -', // Am
        'A4 - - - F4 - - - A4 - - -', // F
        'G#4 - - - B4 - - - D5 - - -', // E7
        'B4 - - - G#4 - - - E4 - - -', // E7
        'A4 - - - - - - - . . . .', // Am
        'G4 - - - C5 - - - E5 - - -', // C
        'D5 - - - C5 - - - G4 - - -', // C
        'B4 - - - D5 - - - G4 - - -', // G
        'C5 - - - - - B4 - C5 - - -', // C
        'G4 - - - C5 - - - E5 - - -', // C
        'F5 - - - C5 - - - G#4 - - -', // Fm
        'G4 - - - E4 - - - C5 - - -', // C
        'G#4 - - - - - - - . . . .', // E7
        ...GREETING,
        'C5 - - - - - B4 - C5 - - -', // Am
        'F5 - - - C5 - - - A4 - - -', // F
        'D#5 - - - C5 - - - A4 - - -', // 이도 저도 아닌 화음에서 한 번 더 미끄러진다
        'B4 - - - D5 - - - G#4 - - -', // E7
        'A4 - - - - - - - . . . .', // Am
      ],
    },
    chord: {
      ...CHORD_VOICE,
      volume: 0.075,
      bars: [
        ...['C4', 'C4', 'D4', 'C4', 'C4', 'C4', 'D#4', 'D4'],
        ...['C4', 'C4', 'D4', 'C4', 'C4', 'D4', 'D4', 'C4'],
        ...['E4', 'E4', 'D4', 'E4', 'E4', 'F4', 'E4', 'D4'],
        ...['C4', 'C4', 'D4', 'C4', 'C4', 'C4', 'D4', 'C4'],
      ].map(pah),
    },
    'chord-low': {
      ...CHORD_VOICE,
      label: '낮은 화음',
      pan: 0.35,
      volume: 0.075,
      bars: [
        ...['A3', 'A3', 'A3', 'A3', 'A3', 'A3', 'A3', 'B3'],
        ...['A3', 'A3', 'A3', 'A3', 'A3', 'B3', 'B3', 'A3'],
        ...['C4', 'C4', 'B3', 'C4', 'C4', 'C4', 'C4', 'B3'],
        ...['A3', 'A3', 'A3', 'A3', 'A3', 'F#3', 'B3', 'A3'],
      ].map(pah),
    },
    'music-box': {
      ...MUSIC_BOX_VOICE,
      pan: 0.4,
      volume: 0.1,
      layers: [echoOf(STEPS_PER_BAR)],
      // 멜로디가 쉬는 자리에만 태엽이 풀리듯 떨어진다
      bars: [
        ...Array<string>(7).fill(REST_BAR),
        '. . . . . . . . E5 . D5 .', // E7
        ...Array<string>(7).fill(REST_BAR),
        '. . . . . . . . E5 . C5 .', // Am
        ...Array<string>(7).fill(REST_BAR),
        '. . . . . . . . D5 . B4 .', // E7
        ...Array<string>(7).fill(REST_BAR),
        '. . . . . . . . C5 . E5 .', // Am
      ],
    },
    bass: {
      ...BASS_VOICE,
      volume: 0.32,
      bars: [
        ...['A2', 'E3', 'D3', 'A2', 'F2', 'A2', 'B2', 'E3'],
        ...['A2', 'E3', 'D3', 'A2', 'F2', 'E2', 'E3', 'A2'],
        ...['C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'G2', 'E3'],
        ...['A2', 'E3', 'D3', 'A2', 'F2', 'F#2', 'E3', 'A2'],
      ].map(first),
    },
  },
};
