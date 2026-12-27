import { ABILITY_NAMES, type AbilityLevels } from '../../data/abilities';
import { POT_WHILE_WATCHED, type Errand } from '../../data/alley/errands';
import {
  FAVORS,
  HELP_INSTEAD_LABEL,
  LATER_LABELS,
  ONE_FAVOR_NOTE,
  type FavorId,
} from '../../data/alley/favors';
import { HEART_TALKS } from '../../data/alley/heartTalks';
import { KITCHEN_TALK, PREP_STORIES } from '../../data/alley/kitchen';
import { MAIN_STORIES, type MainStory } from '../../data/alley/mainStories';
import type { RoomGuestId } from '../../data/alley/rooms';
import { RUMORS, type RumorId } from '../../data/alley/rumors';
import {
  narrate,
  say,
  type AlleyEvent,
  type AlleyLine,
  type AlleyOutcome,
} from '../../data/alley/script';
import { BORI_FRIEND_TALK, SMALL_TALK } from '../../data/alley/smallTalk';
import { BREW_STORIES, TEAHOUSE_TALK } from '../../data/alley/teahouse';
import { errandsWith, todaysErrands, waitingPrep, type Journey } from './journey';
import { asFriend, callerToday, favorFrom, hasHeartTalk, openFavors } from './neighbors';
import { rumorFrom } from './rumors';
import type { StrollTarget, TalkerId } from './spots';

// 무엇을 누르면 어떤 이야기가 벌어지는지. 지금까지의 기록만 보고 정한다

/** 드나드는 문과 장사를 여는 입간판. 이야기 없이 바로 된다 */
export type DoorTarget = Extract<StrollTarget, { readonly kind: 'enter' | 'exit' | 'open' }>;
/** 말을 걸거나 도울 수 있는 것 */
export type TalkTarget = Exclude<StrollTarget, DoorTarget>;

/** 건물 안에서 그냥 나누는 말. 1일차부터 차례로 */
const GUEST_TALK: Readonly<Record<RoomGuestId, readonly (readonly AlleyLine[])[]>> = {
  ...TEAHOUSE_TALK,
  saemi: KITCHEN_TALK,
};

export function isBoriFriend({ doneErrands }: Journey): boolean {
  return doneErrands.includes('bori');
}

/** 아직 안 들은 오늘의 메인 이야기 */
export function waitingStory({ day, morning }: Journey): MainStory | null {
  return morning.isMainDone ? null : (MAIN_STORIES[day - 1] ?? null);
}

/** 누른 것에 준비된 이야기. 그새 할 수 없게 된 일이거나 할 말이 없으면 null */
export function eventFor(target: TalkTarget, journey: Journey): AlleyEvent | null {
  const { day, abilities, brewCount } = journey;
  switch (target.kind) {
    case 'main': {
      const story = waitingStory(journey);
      return story && { opening: story.steps, outcomes: [] };
    }
    case 'errand': {
      const found = todaysErrands(journey).find(({ id }) => id === target.id);
      if (!found) return null;
      if (!found.isOpen) return chat(lockedLines(found.errand, abilities));
      if (target.id === 'pot' && callerToday(journey)) return POT_WHILE_WATCHED;
      return target.id === 'brew' ? nthOrLast(BREW_STORIES, brewCount) : found.errand;
    }
    case 'favor':
      return openFavors(journey).includes(target.id) ? favorEvent(target.id, journey) : null;
    case 'heart': {
      const talk = HEART_TALKS[target.id];
      if (!talk || !hasHeartTalk(journey, target.id)) return null;
      return { opening: talk.steps, outcomes: [] };
    }
    case 'rumor':
      return chat(rumorLines(target.id, journey));
    case 'chat': {
      const talk = smallTalkOf(target.id, journey);
      return chat(talk && [...aboutFavor(target.id, journey), ...talk]);
    }
    case 'guest':
      return chat(GUEST_TALK[target.id][day - 1]);
    case 'prep': {
      const id = waitingPrep(journey);
      return id && PREP_STORIES[id];
    }
  }
}

/**
 * 부탁을 듣고 맡을지 고른다. 한 번 미룬 부탁이면 다시 묻기만 한다.
 * 그 이웃에게 도울 일도 있으면 그쪽도 고를 수 있다. 도울 수 있는 횟수를 쓰는 일이라 저절로 시작하지 않는다
 */
function favorEvent(id: FavorId, journey: Journey): AlleyEvent {
  const { from, request, reminder, yes, thanks, noHurry, favor } = FAVORS[id];
  const { heardFavors } = journey.morning;
  const nothing = { gain: null, gift: null } as const;
  const accept: AlleyOutcome = {
    ...nothing,
    label: `${yes} (+${favor.reward})`,
    steps: [say(...thanks)],
    favor: id,
  };
  if (!heardFavors.includes(id)) {
    const note = heardFavors.length === 0 ? [ONE_FAVOR_NOTE] : [];
    return {
      opening: [say(...request, ...note)],
      outcomes: [accept, { ...nothing, label: LATER_LABELS.first, steps: [say(...noHurry)] }],
    };
  }
  const helps = errandsWith(journey, from)
    .filter(({ isOpen }) => isOpen)
    .slice(0, 1)
    .map(({ id: errand }) => ({ ...nothing, label: HELP_INSTEAD_LABEL, steps: [], errand }));
  return {
    opening: [say(...reminder)],
    outcomes: [accept, ...helps, { ...nothing, label: LATER_LABELS.again, steps: [] }],
  };
}

/** 오늘의 부탁을 맡은 뒤에 말을 걸면 수다보다 먼저 하는 말. 부탁이 없던 이웃이면 비어 있다 */
function aboutFavor(person: TalkerId, journey: Journey): readonly AlleyLine[] {
  const { favor } = journey.morning;
  const friend = asFriend(person);
  const asked = friend && favorFrom(journey, friend);
  if (favor === null || asked === null) return [];
  return favor === asked ? FAVORS[asked].cheer : FAVORS[asked].tooLate;
}

/** 메인 이야기와 상관없는 소문은 그날의 첫인사를 나눈 다음에 이어서 한다. 이미 들었거나 아직 할 때가 아니면 없다 */
function rumorLines(id: RumorId, journey: Journey): readonly AlleyLine[] | undefined {
  const { from, isAfterMain, lines } = RUMORS[id];
  if (rumorFrom(journey, from) !== id) return undefined;
  if (isAfterMain) return lines;
  const index = journey.day - 1;
  const greeting = from === 'deokbae' ? SMALL_TALK[from][index] : GUEST_TALK[from][index];
  return [...(greeting ?? []), ...lines];
}

function smallTalkOf(id: TalkerId, journey: Journey): readonly AlleyLine[] | undefined {
  if (id === 'sundeok') return callerToday(journey)?.talk;
  if (id === 'bori' && isBoriFriend(journey)) return BORI_FRIEND_TALK;
  return SMALL_TALK[id][journey.day - 1];
}

/** 할 때마다 달라지다가, 준비해 둔 것이 다 떨어지면 마지막 것을 되풀이한다. index는 0부터 센다 */
export function nthOrLast<T>(items: readonly [T, ...T[]], index: number): T {
  return items[Math.min(index, items.length - 1)] ?? items[0];
}

/** 그날 할 말을 안 적어 두었으면 null */
function chat(lines: readonly AlleyLine[] | undefined): AlleyEvent | null {
  return lines ? { opening: [say(...lines)], outcomes: [] } : null;
}

/** 아직 못 하는 일을 누르면 하는 생각. 얼마나 더 키우면 되는지 알려 준다 */
function lockedLines({ need, lockedText }: Errand, abilities: AbilityLevels): readonly AlleyLine[] {
  if (!need || lockedText === null) return [];
  const name = ABILITY_NAMES[need.ability];
  return [
    narrate(lockedText),
    narrate(`${name} ${need.level}부터 할 수 있다. (지금 ${abilities[need.ability]})`),
  ];
}
