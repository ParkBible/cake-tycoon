import type { Song } from '../../audio/notation';
import { FLOWING_BARS } from './reunion';
import { THEME_CHORDS, THEME_MELODY } from './title';
import { CHORD_VOICE, echoOf, padVoice } from './voices';

const THEME_HINT_BARS = 3;
/** 타이틀 멜로디의 첫 소절 */
const THEME_HINT = THEME_MELODY.slice(0, THEME_HINT_BARS);
/** 같은 소절에 엔딩 곡이 까는 오르골 */
const MUSIC_BOX_HINT = THEME_CHORDS.slice(0, THEME_HINT_BARS).map((chord) => FLOWING_BARS[chord]);
const STEPS_PER_BAR = 12;
const REST_BAR = '. . . . . . . . . . . .';

/**
 * 쓸쓸한 곡. 인트로의 병실, 10일차 이야기, 엔딩의 비 오는 밤에 흐른다. 엔딩에서 다시 들리면 병실이 떠오르게 하려는 것.
 * E단조. 드럼도 둘째 목소리도 없이, 길게 숨 쉬는 화음 위에 느린 멜로디 하나만 둔다.
 * 오르골은 멜로디가 쉬거나 길게 끄는 자리에 빗방울처럼 한두 음씩만 떨어뜨린다. 계속 울리면 방이 비어 보이지 않는다.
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
      articulation: 'sing',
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
    padHigh: {
      ...padVoice('높은 화음', 0.5),
      volume: 0.065,
      bars: [
        'E4 - - - - - - - - - - -', // Em
        'E4 - - - - - - - - - - -', // C
        'E4 - - - - - - - - - - -', // Am
        'D#4 - - - - - - - - - - -', // B7
        'G4 - - - - - - - - - - -', // Em
        'G4 - - - - - - - - - - -', // C
        'E4 - - - - - D#4 - - - - -', // Am–B7
        'E4 - - - - - - - - - - -', // Em
        'D4 - - - - - - - - - - -', // G
        'D4 - - - - - - - - - - -', // D
        'E4 - - - - - - - - - - -', // Em
        'D4 - - - - - - - - - - -', // Bm
        'G4 - - - - - - - - - - -', // C
        'A4 - - - - - - - - - - -', // Am
        'F#4 - - - - - - - - - - -', // B7
        'E4 - - - - - - - - - - -', // Em
      ],
    },
    padLow: {
      ...padVoice('낮은 화음', -0.5),
      volume: 0.075,
      bars: [
        'G3 - - - - - - - - - - -', // Em
        'G3 - - - - - - - - - - -', // C
        'A3 - - - - - - - - - - -', // Am
        'A3 - - - - - - - - - - -', // B7
        'B3 - - - - - - - - - - -', // Em
        'C4 - - - - - - - - - - -', // C
        'C4 - - - - - A3 - - - - -', // Am–B7
        'G3 - - - - - - - - - - -', // Em
        // 타이틀 멜로디가 지나가는 동안 한 음씩 가라앉는다
        'B3 - - - - - - - - - - -', // G
        'A3 - - - - - - - - - - -', // D
        'G3 - - - - - - - - - - -', // Em
        'F#3 - - - - - - - - - - -', // Bm
        'E4 - - - - - - - - - - -', // C
        'E4 - - - - - - - - - - -', // Am
        'D#4 - - - - - - - - - - -', // B7
        'B3 - - - - - - - - - - -', // Em
      ],
    },
    musicBox: {
      ...CHORD_VOICE,
      label: '오르골',
      pan: 0.4,
      volume: 0.085,
      layers: [echoOf(STEPS_PER_BAR)],
      bars: [
        REST_BAR, // Em
        REST_BAR, // C
        REST_BAR, // Am
        '. . . . . . D#5 - B4 - F#4 -', // B7
        '. . . E5 - - . . . . . .', // Em
        '. . . E5 - - . . . . . .', // C
        REST_BAR, // Am–B7
        '. . . . . . E5 - D5 - B4 -', // Em
        ...MUSIC_BOX_HINT, // G, D, Em
        '. . . . . . F#5 - D5 - B4 -', // Bm
        // 멜로디가 올라가면 내려오고, 마지막에는 같이 내려간다
        'E5 - - C5 - - G4 - - . . .', // C
        'E5 - - A4 - - C5 - - A4 - -', // Am
        'F#5 - - D#5 - - B4 - - F#4 - -', // B7
        '. . . . . . B4 - E5 - - -', // Em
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
