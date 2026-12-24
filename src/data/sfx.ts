import type { Sfx } from '../audio/sfx';
import type { FolkId } from './alley/cast';
import type { AlleySpeakerId } from './alley/script';
import type { GLASS_STEPS } from './glass';
import type { SpeakerId } from './story';

/** 콤보가 이어질수록 이만큼씩 높인다(반음). 다섯 음만 골라서 어떤 화음과 겹쳐도 튀지 않는다 */
export const COMBO_SEMITONES = [0, 2, 4, 7, 9, 12] as const;
/** 글자마다 음높이를 조금씩 바꿔서(반음) 진짜 말처럼 오르내리게 한다 */
export const TALK_SEMITONES = [0, 2, 4] as const;
/** 찻물이 짙어지는 단계마다 이만큼씩 높인다(반음) */
export const STEEP_SEMITONES = [0, 2, 4, 7, 9, 12] as const;
/** 냉차가 차오르는 단계(GLASS_STEPS)마다 이만큼씩 높인다(반음). 잔을 안 보고도 얼마나 찼는지 들린다 */
export const POUR_SEMITONES = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16] as const satisfies {
  readonly length: typeof GLASS_STEPS;
};

// 효과음 악보. 적는 법은 곡과 같다 (audio/notation.ts).
// 장사 음악이 C장조라, 겹쳐 울려도 거슬리지 않게 좋은 일은 C장조 음으로 올라가고
// 나쁜 일은 낮은 음에서 반음씩 내려가거나 멈춘다.
export const SFX = {
  click: {
    label: '누르기',
    stepSec: 0.03,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.12, steps: 'D5 G5' }],
  },
  /**
   * 엔딩에서 다온이 들어오는 순간에도 이 소리를 쓴다. 매일 듣던 종소리라야 문이 열린 것을 바로 안다
   */
  doorbell: {
    label: '손님 옴',
    stepSec: 0.045,
    tracks: [
      { kind: 'tone', wave: 'triangle', volume: 0.2, steps: 'E6 . C6 . E6 - - - -' },
      { kind: 'tone', wave: 'pulse12', volume: 0.04, steps: 'E5 . C5 . E5 - - - -' },
    ],
  },
  baked: {
    label: '굽기 완료',
    stepSec: 0.05,
    tracks: [
      { kind: 'tone', wave: 'triangle', volume: 0.24, steps: 'G5 . G5 - - - - -' },
      { kind: 'tone', wave: 'pulse25', volume: 0.08, steps: 'C5 . C5 - - - - -' },
    ],
  },
  burnt: {
    label: '탐',
    stepSec: 0.07,
    tracks: [
      { kind: 'tone', wave: 'pulse50', volume: 0.16, steps: 'A#3 A3 G#3 G3 - - -' },
      { kind: 'drum', volume: 0.25, steps: 'S . S . H . .' },
    ],
  },
  serve: {
    label: '내주기',
    stepSec: 0.04,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.16, steps: 'C5 E5 G5 -' }],
  },
  /** 연달아 내줄 때는 serve 대신 이 소리가 나고, 이어질수록 높아진다 */
  combo: {
    label: '콤보',
    stepSec: 0.04,
    semitones: COMBO_SEMITONES,
    tracks: [
      { kind: 'tone', wave: 'pulse25', volume: 0.16, steps: 'C5 E5 G5 C6 - -' },
      { kind: 'tone', wave: 'triangle', volume: 0.2, steps: '. . G4 C5 - -' },
    ],
  },
  coin: {
    label: '돈',
    stepSec: 0.035,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.13, steps: 'G5 B5 D6 - - - -' }],
  },
  /** 오늘의 부탁을 해냈을 때 */
  favor: {
    label: '부탁 성공',
    stepSec: 0.06,
    tracks: [
      { kind: 'tone', wave: 'pulse25', volume: 0.13, steps: 'G4 C5 E5 G5 . C6 - - -' },
      { kind: 'tone', wave: 'triangle', volume: 0.18, steps: 'C4 . . E4 . G4 - - -' },
    ],
  },
  /** 이웃의 하트가 하나 찬다. 다른 소리 바로 뒤에 나니 낮고 부드럽게 */
  heart: {
    label: '하트',
    stepSec: 0.07,
    tracks: [
      { kind: 'tone', wave: 'triangle', volume: 0.22, steps: 'G4 C5 - E5 - -' },
      { kind: 'tone', wave: 'pulse25', volume: 0.05, steps: 'C4 E4 - G4 - -' },
    ],
  },
  angry: {
    label: '손님 화남',
    stepSec: 0.055,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.16, steps: 'F4 F4 . D4 C#4 - -' }],
  },
  rejected: {
    label: '거절',
    stepSec: 0.06,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.16, steps: 'C#4 . C#4 - -' }],
  },
  /** 무서운 손님이 털썩 앉는다 */
  thud: {
    label: '털썩',
    stepSec: 0.07,
    tracks: [
      { kind: 'drum', volume: 0.3, steps: 'K . . .' },
      { kind: 'tone', wave: 'triangle', volume: 0.24, steps: 'C3 . D#3 -' },
    ],
  },
  /** 연달아 누르니 짧게 */
  glare: {
    label: '찌릿',
    stepSec: 0.025,
    tracks: [{ kind: 'tone', wave: 'pulse12', volume: 0.12, steps: 'C6 G5 C6 G5' }],
  },
  /** 먹튀 손님이 살금살금 나간다 */
  sneak: {
    label: '살금살금',
    stepSec: 0.06,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.13, steps: 'E4 . F4 . E4 . F4 .' }],
  },
  caught: {
    label: '잡았다',
    stepSec: 0.05,
    tracks: [
      { kind: 'drum', volume: 0.25, steps: 'S . . . . .' },
      { kind: 'tone', wave: 'pulse25', volume: 0.14, steps: 'G4 G4 C5 . E5 -' },
    ],
  },
  /** 후다닥 달아난다 */
  scamper: {
    label: '후다닥',
    stepSec: 0.035,
    tracks: [
      { kind: 'drum', volume: 0.14, steps: 'H . H . H . H .' },
      { kind: 'tone', wave: 'triangle', volume: 0.16, steps: 'C5 A4 C5 A4 F4 D4 C4 -' },
    ],
  },
  'talk-mingu': {
    label: '민구 말',
    stepSec: 0.04,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.09, steps: 'G3' }],
  },
  'talk-saemi': {
    label: '새미 말',
    stepSec: 0.04,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.09, steps: 'C5' }],
  },
  'talk-daon': {
    label: '다온 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.09, steps: 'A5' }],
  },
  'talk-uncle': {
    label: '덕배 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.09, steps: 'D4' }],
  },
  'talk-elder': {
    label: '노인 말',
    stepSec: 0.05,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.18, steps: 'B3' }],
  },
  'talk-student': {
    label: '학생 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse12', volume: 0.12, steps: 'F5' }],
  },
  'talk-auntie': {
    label: '아주머니 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse12', volume: 0.09, steps: 'A4' }],
  },
  'talk-youth': {
    label: '청년 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.08, steps: 'F4' }],
  },
  'talk-sanggu': {
    label: '상구 말',
    stepSec: 0.035,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.07, steps: 'F4' }],
  },
  'talk-duchil': {
    label: '두칠 말',
    stepSec: 0.05,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.2, steps: 'E3' }],
  },
  'talk-chan': {
    label: '찬이 말',
    stepSec: 0.03,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.06, steps: 'C5' }],
  },
  /** 부드럽고 낮은 휘파람 같은 목소리 */
  'talk-hangyeol': {
    label: '한결 말',
    stepSec: 0.045,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.16, steps: 'G4' }],
  },
  'talk-narrator': {
    label: '해설',
    stepSec: 0.03,
    semitones: TALK_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.14, steps: 'E4' }],
  },
  bark: {
    label: '멍멍',
    stepSec: 0.04,
    tracks: [{ kind: 'tone', wave: 'pulse50', volume: 0.12, steps: 'A4 E4 . . A4 E4 . .' }],
  },
  meow: {
    label: '야옹',
    stepSec: 0.06,
    tracks: [{ kind: 'tone', wave: 'pulse12', volume: 0.1, steps: 'E5 G5 A5 G5 E5 -' }],
  },
  jump: {
    label: '폴짝',
    stepSec: 0.03,
    tracks: [{ kind: 'tone', wave: 'pulse25', volume: 0.1, steps: 'G4 C5 E5' }],
  },
  splash: {
    label: '첨벙',
    stepSec: 0.05,
    tracks: [{ kind: 'drum', volume: 0.22, steps: 'S H H' }],
  },
  /** 찻물이 짙어진다. 연달아 나니 짧고 작게 */
  drip: {
    label: '또롱',
    stepSec: 0.03,
    semitones: STEEP_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.16, steps: 'C5 G5 -' }],
  },
  /** 잔에 냉차가 차오른다. 장사 음악과 다른 소리에 섞이니 낮고 작게 */
  pour: {
    label: '쪼르르',
    stepSec: 0.03,
    semitones: POUR_SEMITONES,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.14, steps: 'C4 G4 C4' }],
  },
  /** 냉차가 알맞게 찼다. 이제 멈추라는 신호 */
  enough: {
    label: '알맞게 참',
    stepSec: 0.04,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.2, steps: 'E5 A5 - -' }],
  },
  /** 거품기가 한 바퀴 돈다. 계속 나니 작게, 그래도 음악에 묻히지는 않게 */
  whisk: {
    label: '사각사각',
    stepSec: 0.03,
    tracks: [{ kind: 'drum', volume: 0.12, steps: 'H . H' }],
  },
  /** 레몬 껍질이 강판에 갈린다 */
  grate: {
    label: '슥슥',
    stepSec: 0.03,
    tracks: [{ kind: 'drum', volume: 0.11, steps: 'H H' }],
  },
  /** 딸기가 예쁘게 썰린다 */
  slice: {
    label: '쓱싹',
    stepSec: 0.035,
    tracks: [
      { kind: 'drum', volume: 0.12, steps: 'H . K . .' },
      { kind: 'tone', wave: 'triangle', volume: 0.16, steps: '. . C5 G5 -' },
    ],
  },
  /** 짐을 옮기거나 트럭을 미는 힘. 연달아 누르니 짧고 낮게 */
  push: {
    label: '영차',
    stepSec: 0.035,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.22, steps: 'C4 E4' }],
  },
  duck: {
    label: '숙이기',
    stepSec: 0.03,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.2, steps: 'E4 C4 G3' }],
  },
  /** 주먹이나 발이 허공을 가른다 */
  dodge: {
    label: '휙',
    stepSec: 0.03,
    tracks: [{ kind: 'drum', volume: 0.12, steps: 'H H' }],
  },
  flick: {
    label: '딱밤',
    stepSec: 0.035,
    tracks: [
      { kind: 'drum', volume: 0.3, steps: 'S . . . . .' },
      { kind: 'tone', wave: 'pulse25', volume: 0.14, steps: 'G5 . C5 E5 G5 -' },
    ],
  },
  hurt: {
    label: '맞음',
    stepSec: 0.05,
    tracks: [
      { kind: 'drum', volume: 0.3, steps: 'K . .' },
      { kind: 'tone', wave: 'triangle', volume: 0.2, steps: 'E3 D#3 D3' },
    ],
  },
  downed: {
    label: '주저앉음',
    stepSec: 0.08,
    tracks: [{ kind: 'tone', wave: 'triangle', volume: 0.22, steps: 'G3 F#3 F3 E3 - -' }],
  },
} as const satisfies Record<string, Sfx>;

export type SfxId = keyof typeof SFX;

const FOLK_TALK_SFX: Readonly<Record<FolkId, SfxId>> = {
  deokbae: 'talk-uncle',
  'tea-grandpa': 'talk-elder',
  sundeok: 'talk-elder',
  yuna: 'talk-student',
  sanggu: 'talk-sanggu',
  duchil: 'talk-duchil',
  chan: 'talk-chan',
  hangyeol: 'talk-hangyeol',
};
/** 말하는 사람마다 다른 목소리. 얼굴을 숨긴 ???는 목소리만으로 다온인 것을 알 수 있다 */
export const TALK_SFX: Readonly<Record<SpeakerId, SfxId>> = {
  mingu: 'talk-mingu',
  saemi: 'talk-saemi',
  daon: 'talk-daon',
  ...FOLK_TALK_SFX,
  stranger: 'talk-daon',
};
export const NARRATOR_SFX: SfxId = 'talk-narrator';

/** 골목에서 말하는 이웃의 목소리. 동물은 말 대신 우는 소리를 한 번 내고 글자는 조용히 나온다 */
export const ALLEY_TALK_SFX: Readonly<Record<AlleySpeakerId, SfxId | null>> = {
  mingu: 'talk-mingu',
  saemi: 'talk-saemi',
  ...FOLK_TALK_SFX,
  auntie: 'talk-auntie',
  youth: 'talk-youth',
  bori: null,
  kitten: null,
};
