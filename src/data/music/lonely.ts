import type { Song } from '../../audio/notation';
import { THEME_MELODY } from './title';

/** 타이틀 멜로디의 첫 소절 */
const THEME_HINT = THEME_MELODY.slice(0, 3);

/**
 * 쓸쓸한 곡. 인트로의 병실, 10일차 이야기, 엔딩의 비 오는 밤에 흐른다. 엔딩에서 다시 들리면 병실이 떠오르게 하려는 것.
 * E단조. 드럼 없이 느린 멜로디와 낮은 삼각파만 둬서 방이 비어 보이게 한다.
 * 가운데에 타이틀 멜로디의 첫 소절이 쓸쓸하게 스쳐 지나가고, 엔딩에서 온전히 돌아온다 (reunion.ts).
 */
export const LONELY: Song = {
  name: '쓸쓸한 방',
  bpm: 66,
  stepsPerBar: 12,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse50',
      volume: 0.11,
      bars: [
        'B5 - - - - - G5 - - E5 - -', // Em
        'G5 - - - - - E5 - - C5 - -', // C
        'E5 - - A5 - - C6 - - B5 - A5', // Am
        'F#5 - - - - - - - - . . .', // B7
        'B5 - - - - - D6 - - B5 - -', // Em
        'C6 - - - - - G5 - - E5 - -', // C
        'A5 - - G5 - - F#5 - - D#5 - -', // Am–B7
        'E5 - - - - - - - - . . .', // Em
        ...THEME_HINT, // G, D, Em
        'F#5 - - - - - - - - . . .', // Bm
        'E5 - - G5 - - C6 - - B5 - -', // C
        'A5 - - C6 - - E6 - - C6 - -', // Am
        'B5 - - A5 - - F#5 - - D#5 - -', // B7
        'E5 - - - - - - - - . . .', // Em
      ],
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.26,
      bars: [
        'E3 - - B3 - - G4 - - B3 - -', // Em
        'C3 - - G3 - - E4 - - G3 - -', // C
        'A2 - - E3 - - C4 - - E3 - -', // Am
        'B2 - - F#3 - - D#4 - - F#3 - -', // B7
        'E3 - - B3 - - G4 - - B3 - -', // Em
        'C3 - - G3 - - E4 - - G3 - -', // C
        'A2 - - E3 - - B2 - - F#3 - -', // Am–B7
        'E3 - - B3 - - G3 - - B2 - -', // Em
        'G2 - - D3 - - B3 - - D3 - -', // G
        'F#2 - - D3 - - A3 - - D3 - -', // D
        'E3 - - B3 - - G4 - - B3 - -', // Em
        'B2 - - F#3 - - D4 - - F#3 - -', // Bm
        'C3 - - G3 - - E4 - - G3 - -', // C
        'A2 - - E3 - - C4 - - E3 - -', // Am
        'B2 - - F#3 - - D#4 - - F#3 - -', // B7
        'E3 - - B3 - - G3 - - B2 - -', // Em
      ],
    },
  },
};
