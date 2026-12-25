import type { AbilityId } from '../abilities';
import type { MinguMood, SaemiMood } from '../people';
import type { SfxId } from '../sfx';
import {
  FOLK_NAMES,
  type AnimalId,
  type FolkId,
  type FolkMood,
  type GangId,
  type StageId,
} from './cast';
import type { ErrandId } from './errands';
import type { FavorId } from './favors';
import type { AlleyGameId } from './games';
import type { RegularId } from './rooms';
import type { AlleyPlaceId } from './street';

// 골목에서 벌어지는 일의 대본을 적는 법. 이야기 장면(data/story.ts)과 달리 걷기와 고르기와 놀이와 싸움이 섞여 있다

export type AlleySpeakerId = 'mingu' | 'saemi' | FolkId | RegularId | AnimalId;

export const ALLEY_SPEAKER_NAMES: Readonly<Record<AlleySpeakerId, string>> = {
  mingu: '민구',
  saemi: '새미',
  ...FOLK_NAMES,
  auntie: '아주머니',
  youth: '청년',
  bori: '보리',
  kitten: '고양이',
};

/** 단골과 동물은 표정이 없다. null은 해설 */
export type AlleyVoice =
  | { readonly speaker: null | RegularId | AnimalId }
  | { readonly speaker: FolkId; readonly mood: FolkMood }
  | { readonly speaker: 'mingu'; readonly mood: MinguMood }
  | { readonly speaker: 'saemi'; readonly mood: SaemiMood };

export type AlleyLine = AlleyVoice & {
  readonly text: string;
  /** 글자 소리 대신, 이 줄이 뜨는 순간 한 번 나는 소리 */
  readonly sound?: SfxId;
};

export type AlleyStep =
  | { readonly kind: 'talk'; readonly lines: readonly AlleyLine[] }
  /** 함께 있는 사람과 나란히 그곳까지 걷는다. lines는 걸으면서 하는 말이고, 도착해도 다 들어야 넘어간다 */
  | { readonly kind: 'walk'; readonly to: AlleyPlaceId; readonly lines: readonly AlleyLine[] }
  | { readonly kind: 'play'; readonly game: AlleyGameId }
  | { readonly kind: 'fight'; readonly foe: GangId }
  /** 무엇이라고 할지 고른다. 뒤에 이어지는 이야기는 같고 그 자리의 대답만 달라진다 */
  | { readonly kind: 'ask'; readonly options: readonly AskOption[] }
  | StageDirection;

export interface AskOption {
  readonly label: string;
  readonly steps: readonly AlleyStep[];
}

/** 사람과 짐을 옮기는 지시. 말도 고를 것도 없다 */
export type StageDirection =
  /** 골목 좌표로 적은 자리에 가서 선다. 골목에 없던 사람은 화면 밖에서 걸어 들어온다. 다 설 때까지 기다린다 */
  | { readonly kind: 'gather'; readonly xs: Readonly<Partial<Record<StageId, number>>> }
  /** 화면 밖으로 떠난다. 기다리지 않고 바로 이어진다 */
  | { readonly kind: 'leave'; readonly who: readonly StageId[] }
  /** 메인 이야기에 나오는 짐을 건네받거나 돌려준다 */
  | { readonly kind: 'bundle'; readonly isMinguHolding: boolean };

/** 아침에 받아 와서 그날 장사에만 쓰는 것 */
export const GIFT_IDS = ['strawberry', 'teaguests', 'bori'] as const;
export type GiftId = (typeof GIFT_IDS)[number];

export interface AlleyOutcome {
  /** 고르는 버튼에 적는 말. 고를 것이 없는 일이면 null */
  readonly label: string | null;
  readonly steps: readonly AlleyStep[];
  /** 하나 오르는 능력치 */
  readonly gain: AbilityId | null;
  readonly gift: GiftId | null;
  /** 오늘 장사에서 지키기로 하는 부탁 */
  readonly favor?: FavorId;
  /** 고르면 바로 이어서 하는 동네 일 */
  readonly errand?: ErrandId;
}

export interface AlleyEvent {
  readonly opening: readonly AlleyStep[];
  /** 둘 이상이면 opening이 끝나고 하나를 고른다. 비어 있으면 opening으로 끝난다 */
  readonly outcomes: readonly AlleyOutcome[];
}

/** 말을 나누다가 놀이를 하고, 잘했든 못했든 같은 말로 맺는 이야기. 능력치도 받는 것도 없다 */
export const gameStory = (
  game: AlleyGameId,
  opening: readonly AlleyStep[],
  after: readonly AlleyLine[],
): AlleyEvent => ({
  opening: [...opening, play(game)],
  outcomes: [{ label: null, steps: [say(...after)], gain: null, gift: null }],
});

export const say = (...lines: readonly AlleyLine[]): AlleyStep => ({ kind: 'talk', lines });
export const walkTo = (to: AlleyPlaceId, ...lines: readonly AlleyLine[]): AlleyStep => ({
  kind: 'walk',
  to,
  lines,
});
export const play = (game: AlleyGameId): AlleyStep => ({ kind: 'play', game });
export const fight = (foe: GangId): AlleyStep => ({ kind: 'fight', foe });
export const ask = (...options: readonly AskOption[]): AlleyStep => ({ kind: 'ask', options });
/** 고르는 말 하나와 그 뒤에 오가는 말 */
export const option = (label: string, ...lines: readonly AlleyLine[]): AskOption => ({
  label,
  steps: [say(...lines)],
});
export const gather = (xs: Readonly<Partial<Record<StageId, number>>>): AlleyStep => ({
  kind: 'gather',
  xs,
});
export const leave = (...who: readonly StageId[]): AlleyStep => ({ kind: 'leave', who });
export const takeBundle: AlleyStep = { kind: 'bundle', isMinguHolding: true };
export const returnBundle: AlleyStep = { kind: 'bundle', isMinguHolding: false };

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
const folk =
  (speaker: FolkId) =>
  (text: string, mood: FolkMood = 'calm'): AlleyLine => ({ speaker, mood, text });
export const deokbae = folk('deokbae');
export const teaGrandpa = folk('tea-grandpa');
export const sundeok = folk('sundeok');
export const yuna = folk('yuna');
export const sanggu = folk('sanggu');
export const duchil = folk('duchil');
export const chan = folk('chan');
export const hangyeol = folk('hangyeol');
export const auntie = (text: string): AlleyLine => ({ speaker: 'auntie', text });
export const youth = (text: string): AlleyLine => ({ speaker: 'youth', text });
export const bark = (text: string): AlleyLine => ({ speaker: 'bori', text, sound: 'bark' });
export const meow = (text: string): AlleyLine => ({ speaker: 'kitten', text, sound: 'meow' });
