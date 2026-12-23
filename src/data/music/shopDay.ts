import type { Song } from '../../audio/notation';

/**
 * 장사 중 (시험판, 앞부분 8마디). PLAN.md 6-2: 슈퍼헥사곤처럼 몰아치되 밝고 귀엽게.
 * 시험판이라 사용자가 들어 본 피드백을 받은 뒤 M6에서 곡 전체로 늘리고 다듬는다.
 * C장조, 코드 진행 C–G–Am–F–C–G–F–G. 마지막 마디가 G(딸림화음)라 첫 마디 C로 자연스럽게 돌아간다.
 * - 멜로디(펄스 25%): 화음 음을 따라 통통 튀는 8분·16분음표
 * - 화음(펄스 12.5%): 16분음표 아르페지오로 쉬지 않고 몰아친다. 작게 깔아서 멜로디를 가리지 않게 한다
 * - 베이스(삼각파): 8분음표로 근음 옥타브를 오간다
 * - 드럼: 매 박 킥, 2·4박 스네어, 8분 하이햇. 마지막 마디에 스네어 몰아치기
 */
export const SHOP_DAY: Song = {
  name: '장사 중',
  bpm: 150,
  stepsPerBar: 16,
  channels: {
    melody: {
      kind: 'tone',
      label: '멜로디',
      wave: 'pulse25',
      volume: 0.16,
      bars: [
        'E5 . G5 . C6 - G5 . E5 . G5 - A5 . G5 .', // C
        'D5 . G5 . B5 - G5 . D6 - - . B5 . G5 .', // G
        'C6 . B5 . A5 - E5 . A5 . C6 - E6 - - .', // Am
        'F5 - A5 - C6 - A5 . F5 . G5 . A5 - G5 .', // F
        'E5 . G5 . C6 - G5 . E6 - D6 . C6 - G5 .', // C
        'B5 . D6 . G6 - D6 . B5 . D6 - B5 . G5 .', // G
        'A5 - C6 - F6 - E6 . D6 . C6 . A5 - C6 .', // F
        'D6 - - . B5 - - . G5 - B5 - D6 - - -', // G
      ],
    },
    arpeggio: {
      kind: 'tone',
      label: '화음',
      wave: 'pulse12',
      volume: 0.06,
      bars: [
        'C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6', // C
        'G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5', // G
        'A4 C5 E5 A5 A4 C5 E5 A5 A4 C5 E5 A5 A4 C5 E5 A5', // Am
        'F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5', // F
        'C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6 C5 E5 G5 C6', // C
        'G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5', // G
        'F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5 F4 A4 C5 F5', // F
        'G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5 G4 B4 D5 G5', // G
      ],
    },
    bass: {
      kind: 'tone',
      label: '베이스',
      wave: 'triangle',
      volume: 0.3,
      bars: [
        'C2 - C3 - C2 - C3 - C2 - C3 - C2 - C3 -', // C
        'G2 - G3 - G2 - G3 - G2 - G3 - G2 - G3 -', // G
        'A2 - A3 - A2 - A3 - A2 - A3 - A2 - A3 -', // Am
        'F2 - F3 - F2 - F3 - F2 - F3 - F2 - F3 -', // F
        'C2 - C3 - C2 - C3 - C2 - C3 - C2 - C3 -', // C
        'G2 - G3 - G2 - G3 - G2 - G3 - G2 - G3 -', // G
        'F2 - F3 - F2 - F3 - F2 - F3 - F2 - F3 -', // F
        'G2 - G3 - G2 - G3 - G2 - G3 - G2 - G3 -', // G
      ],
    },
    drums: {
      kind: 'drum',
      label: '드럼',
      volume: 0.35,
      bars: [
        'K . h . KS . h . K . h . KS . h .', // C
        'K . h . KS . h . K . h . KS . h .', // G
        'K . h . KS . h . K . h . KS . h .', // Am
        'K . h . KS . h . K . h . KS . h .', // F
        'K . h . KS . h . K . h . KS . h .', // C
        'K . h . KS . h . K . h . KS . h .', // G
        'K . h . KS . h . K . h . KS . h .', // F
        'K . h . KS . h . K . S S S S S S', // G
      ],
    },
  },
};

/** 마감 임박 때는 같은 곡을 이 템포로 빠르게 친다 */
export const SHOP_DAY_CLOSING_BPM = 180;

export const SHOP_DAY_TEMPOS = [
  { label: '기본', bpm: SHOP_DAY.bpm },
  { label: '마감 임박', bpm: SHOP_DAY_CLOSING_BPM },
] as const;
