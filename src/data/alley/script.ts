import type { AbilityId } from '../abilities';
import type { MinguMood, SaemiMood } from '../people';
import type { SfxId } from '../sfx';
import type { ErrandGameId } from './games';

// 골목에서 벌어지는 일의 대본을 적는 법. 이야기 장면(data/story.ts)과 달리 걷기와 고르기와 놀이가 섞여 있다

export const ALLEY_PLACE_IDS = ['shop', 'truck', 'teahouse', 'bus-stop', 'park', 'bakery'] as const;
export type AlleyPlaceId = (typeof ALLEY_PLACE_IDS)[number];

/** 골목에서 만나는 이웃. 말할 때 큰 그림이 나온다 */
export const NEIGHBOR_IDS = ['deokbae', 'tea-grandpa', 'sundeok', 'yuna'] as const;
export type NeighborId = (typeof NEIGHBOR_IDS)[number];

export const ANIMAL_IDS = ['bori', 'kitten'] as const;
export type AnimalId = (typeof ANIMAL_IDS)[number];

export type AlleySpeakerId = 'mingu' | 'saemi' | NeighborId | AnimalId;

/** 이름표에 적는 이름. 아직 통성명하지 않은 사람은 보이는 대로 부른다 */
export const ALLEY_SPEAKER_NAMES: Readonly<Record<AlleySpeakerId, string>> = {
  mingu: '민구',
  saemi: '새미',
  deokbae: '덕배',
  'tea-grandpa': '할아버지',
  sundeok: '할머니',
  yuna: '학생',
  bori: '보리',
  kitten: '고양이',
};

/** 표정은 지금 민구와 새미만 바뀐다. null은 해설 */
export type AlleyVoice =
  | { readonly speaker: null | NeighborId | AnimalId }
  | { readonly speaker: 'mingu'; readonly mood: MinguMood }
  | { readonly speaker: 'saemi'; readonly mood: SaemiMood };

export type AlleyLine = AlleyVoice & {
  readonly text: string;
  /** 글자 소리 대신, 이 줄이 뜨는 순간 한 번 나는 소리 */
  readonly sound?: SfxId;
};

export type AlleyStep =
  | { readonly kind: 'talk'; readonly lines: readonly AlleyLine[] }
  /** 함께 있는 사람과 나란히 그곳까지 걷는다 */
  | { readonly kind: 'walk'; readonly to: AlleyPlaceId }
  | { readonly kind: 'play'; readonly game: ErrandGameId };

/** 아침에 받아 와서 그날 장사에만 쓰는 것 */
export const GIFT_IDS = ['strawberry', 'rumor', 'bori'] as const;
export type GiftId = (typeof GIFT_IDS)[number];

export interface AlleyOutcome {
  /** 고르는 버튼에 적는 말. 고를 것이 없는 일이면 null */
  readonly label: string | null;
  readonly steps: readonly AlleyStep[];
  /** 하나 오르는 능력치 */
  readonly gain: AbilityId | null;
  readonly gift: GiftId | null;
}

export interface AlleyEvent {
  readonly opening: readonly AlleyStep[];
  /** 둘 이상이면 opening이 끝나고 하나를 고른다. 비어 있으면 opening으로 끝난다 */
  readonly outcomes: readonly AlleyOutcome[];
}

export const say = (...lines: readonly AlleyLine[]): AlleyStep => ({ kind: 'talk', lines });
export const walkTo = (to: AlleyPlaceId): AlleyStep => ({ kind: 'walk', to });
export const play = (game: ErrandGameId): AlleyStep => ({ kind: 'play', game });

export const narrate = (text: string): AlleyLine => ({ speaker: null, text });
export const mingu = (text: string, mood: MinguMood = 'calm'): AlleyLine => ({
  speaker: 'mingu',
  mood,
  text,
});
export const saemi = (text: string, mood: SaemiMood = 'calm'): AlleyLine => ({
  speaker: 'saemi',
  mood,
  text,
});
export const deokbae = (text: string): AlleyLine => ({ speaker: 'deokbae', text });
export const teaGrandpa = (text: string): AlleyLine => ({ speaker: 'tea-grandpa', text });
export const sundeok = (text: string): AlleyLine => ({ speaker: 'sundeok', text });
export const yuna = (text: string): AlleyLine => ({ speaker: 'yuna', text });
export const bark = (text: string): AlleyLine => ({ speaker: 'bori', text, sound: 'bark' });
export const meow = (text: string): AlleyLine => ({ speaker: 'kitten', text, sound: 'meow' });
