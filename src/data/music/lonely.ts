import type { Song } from '../../audio/notation';
import { THEME_MELODY } from './title';
import { echoOf } from './voices';

/** 타이틀 멜로디의 첫 소절 */
const THEME_HINT = THEME_MELODY.slice(0, 3);
const STEPS_PER_BAR = 12;

/**
 * 쓸쓸한 곡. 인트로의 병실, 10일차 이야기, 엔딩의 비 오는 밤에 흐른다. 엔딩에서 다시 들리면 병실이 떠오르게 하려는 것.
 * E단조. 드럼도 둘째 목소리도 없이 느린 멜로디와 낮은 삼각파만 둔다. 메아리만 남아서 방이 비어 보인다.
 * 가운데에 타이틀 멜로디의 첫 소절이 쓸쓸하게 스쳐 지나가고, 엔딩에서 온전히 돌아온다 (reunion.ts).
 */
export const LONELY: Song = {
  name: '쓸쓸한 방',
  bpm: 66,
  stepsPerBar: STEPS_PER_BAR,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse50',
      volume: 0.13,
      layers: [echoOf(STEPS_PER_BAR)],
      bars: [
        'B4 - - - - - G4 - - E4 - -', // Em
        'G4 - - - - - E4 - - C4 - -', // C
        'E4 - - A4 - - C5 - - B4 - A4', // Am
        'F#4 - - - - - - - - . . .', // B7
        'B4 - - - - - D5 - - B4 - -', // Em
        'C5 - - - - - G4 - - E4 - -', // C
        'A4 - - G4 - - F#4 - - D#4 - -', // Am–B7
        'E4 - - - - - - - - . . .', // Em
        ...THEME_HINT, // G, D, Em
        'F#4 - - - - - - - - . . .', // Bm
        'E4 - - G4 - - C5 - - B4 - -', // C
        'A4 - - C5 - - E5 - - C5 - -', // Am
        'B4 - - A4 - - F#4 - - D#4 - -', // B7
        'E4 - - - - - - - - . . .', // Em
      ],
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.26,
      bars: [
        'E3 - - B3 - - G3 - - B3 - -', // Em
        'C3 - - G3 - - E3 - - G3 - -', // C
        'A2 - - E3 - - C3 - - E3 - -', // Am
        'B2 - - F#3 - - D#3 - - F#3 - -', // B7
        'E3 - - B3 - - G3 - - B3 - -', // Em
        'C3 - - G3 - - E3 - - G3 - -', // C
        'A2 - - E3 - - B2 - - F#3 - -', // Am–B7
        'E3 - - B3 - - G3 - - B2 - -', // Em
        'G2 - - D3 - - B3 - - D3 - -', // G
        'F#2 - - D3 - - A3 - - D3 - -', // D
        'E3 - - B3 - - G3 - - E3 - -', // Em
        'B2 - - F#3 - - D3 - - F#3 - -', // Bm
        'C3 - - G3 - - E3 - - G3 - -', // C
        'A2 - - E3 - - C3 - - E3 - -', // Am
        'B2 - - F#3 - - D#3 - - F#3 - -', // B7
        'E3 - - B3 - - G3 - - B2 - -', // Em
      ],
    },
  },
};
