import { FOLK_NAMES } from '../../data/alley/cast';
import { FAREWELLS } from '../../data/alley/farewells';
import {
  CALLERS,
  FAVORS,
  FAVOR_IDS,
  type Caller,
  type FavorId,
  type NeighborFavor,
} from '../../data/alley/favors';
import { HEART_TALKS } from '../../data/alley/heartTalks';
import { FRIEND_IDS, HEART_DEEDS, MAX_HEARTS, type FriendId } from '../../data/alley/neighbors';
import type { DayResult } from '../day';
import type { Journey } from './journey';

// 이웃과 얼마나 친해졌는지와, 이웃이 거는 부탁

/** 하트를 주고받는 이웃이면 그대로, 아니면 null */
export function asFriend(person: string | null): FriendId | null {
  return FRIEND_IDS.find((id) => id === person) ?? null;
}

/** 이웃의 하트가 지금 몇 개 찼는지. 지금까지 한 일을 세어서 정한다 */
export function heartsOf(
  { day, morning, doneErrands, keptFavors }: Journey,
  friend: FriendId,
): number {
  const { errands, storyDays } = HEART_DEEDS[friend];
  const helped = errands.filter((id) => doneErrands.includes(id));
  const told = storyDays.filter(
    (storyDay) => storyDay < day || (storyDay === day && morning.isMainDone),
  );
  const kept = keptFavors.filter((id) => FAVORS[id].from === friend);
  return Math.min(helped.length + told.length + kept.length, MAX_HEARTS);
}

/** 하트가 가장 많이 찬 이웃. 똑같으면 부탁을 들어준 이웃이 먼저다 */
export function closestFriend(journey: Journey): FriendId {
  const closenessOf = (friend: FriendId): number =>
    heartsOf(journey, friend) + (hasKeptFavorOf(journey, friend) ? 0.5 : 0);
  return FRIEND_IDS.reduce((closest, friend) =>
    closenessOf(friend) > closenessOf(closest) ? friend : closest,
  );
}

/** 가장 친해진 이웃이 내일을 두고 하는 말 */
export function farewellFrom(journey: Journey, friend: FriendId): string {
  const { kept, usual } = FAREWELLS[friend];
  return hasKeptFavorOf(journey, friend) ? kept : usual;
}

/** 지금 맡을 수 있는 부탁. 메인 이야기를 마쳐야 들을 수 있고, 하나를 맡으면 나머지는 사라진다 */
export function openFavors({ day, morning }: Journey): readonly FavorId[] {
  return morning.favor === null ? favorsToday({ day, morning }) : [];
}

/** 아직 안 들어 본 부탁이 있는지. 다 들어 보고 안 맡기로 했으면 false */
export function hasUnheardFavor(journey: Journey): boolean {
  return openFavors(journey).some((id) => !journey.morning.heardFavors.includes(id));
}

/** 그 이웃이 오늘 거는 부탁. 맡을 수 없게 됐어도 찾아 준다 */
export function favorFrom(journey: Journey, friend: FriendId): FavorId | null {
  return favorsToday(journey).find((id) => FAVORS[id].from === friend) ?? null;
}

/** 누구의 부탁인지 알려 주는 제목 */
export function favorTitle({ from }: NeighborFavor): string {
  return `${FOLK_NAMES[from]}의 부탁`;
}

export function hearFavor(journey: Journey, id: FavorId): Journey {
  const { morning } = journey;
  if (morning.heardFavors.includes(id)) return journey;
  return { ...journey, morning: { ...morning, heardFavors: [...morning.heardFavors, id] } };
}

/** 오늘의 부탁으로 맡는다. 맡고 나면 바꿀 수 없다 */
export function acceptFavor(journey: Journey, id: FavorId): Journey {
  if (!openFavors(journey).includes(id)) return journey;
  return { ...journey, morning: { ...journey.morning, favor: id } };
}

/** 장사를 마치고 딴 별과, 맡은 부탁을 지켰는지 적는다. 같은 날 장사를 다시 하면 마지막 결과만 남는다 */
export function recordShop(
  journey: Journey,
  { favor, stars }: Pick<DayResult, 'favor' | 'stars'>,
): Journey {
  const { favor: id } = journey.morning;
  const others = journey.keptFavors.filter((kept) => kept !== id);
  return {
    ...journey,
    keptFavors: id !== null && favor?.isDone ? [...others, id] : others,
    lastStars: stars,
  };
}

/**
 * 장사를 건너뛰면 별 하나만큼 번 것으로 친다 (journey.ts의 earningsWhenSkipped).
 * 맡은 부탁은 없던 일이 된다. 못 지켰다고 서운해하는 사람은 없다
 */
export function skipShop(journey: Journey): Journey {
  return { ...journey, lastStars: 1, morning: { ...journey.morning, favor: null } };
}

/** 친해진 이웃에게 아직 안 들은 속 이야기가 있는지 */
export function hasHeartTalk(journey: Journey, friend: FriendId): boolean {
  const talk = HEART_TALKS[friend];
  if (!talk || journey.heartTalks.includes(friend)) return false;
  return journey.day >= talk.fromDay && heartsOf(journey, friend) > 0;
}

export function finishHeartTalk(journey: Journey, friend: FriendId): Journey {
  if (!hasHeartTalk(journey, friend)) return journey;
  return { ...journey, heartTalks: [...journey.heartTalks, friend] };
}

/** 메인 이야기가 끝난 뒤에 볼일이 있어 골목에 나온 이웃. 없으면 null */
export function callerToday({ day, morning }: Journey): Caller | null {
  if (!morning.isMainDone) return null;
  return CALLERS.find((caller) => caller.day === day) ?? null;
}

function hasKeptFavorOf({ keptFavors }: Journey, friend: FriendId): boolean {
  return keptFavors.some((id) => FAVORS[id].from === friend);
}

function favorsToday({ day, morning }: Pick<Journey, 'day' | 'morning'>): readonly FavorId[] {
  return morning.isMainDone ? FAVOR_IDS.filter((id) => FAVORS[id].day === day) : [];
}
