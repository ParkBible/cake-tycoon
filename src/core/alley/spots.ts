import type { AlleyMark, StoryPersonId } from '../../data/alley/cast';
import { ERRANDS, type ErrandId } from '../../data/alley/errands';
import type { Caller, FavorId } from '../../data/alley/favors';
import type { FriendId } from '../../data/alley/neighbors';
import {
  ROOMS,
  ROOM_GUEST_IDS,
  ROOM_IDS,
  type Room,
  type RoomGuestId,
  type RoomId,
  type RoomPlace,
} from '../../data/alley/rooms';
import type { RumorId } from '../../data/alley/rumors';
import { RESIDENT_IDS, type ResidentId } from '../../data/alley/smallTalk';
import { errandsWith, todaysErrands, waitingPrep, type Journey } from './journey';
import { asFriend, favorFrom, hasHeartTalk, openFavors } from './neighbors';
import { rumorFrom } from './rumors';
import type { CastId } from './streetCast';

/** 골목에서 말을 걸 수 있는 이웃과 동물. 늘 있는 이웃과, 볼일이 있어 나온 이웃 */
export type TalkerId = ResidentId | Caller['person'];

export type StrollTarget =
  | { readonly kind: 'main' }
  | { readonly kind: 'errand'; readonly id: ErrandId }
  /** 이웃이 거는 부탁을 듣는다 */
  | { readonly kind: 'favor'; readonly id: FavorId }
  /** 친해진 이웃의 속 이야기를 듣는다 */
  | { readonly kind: 'heart'; readonly id: FriendId }
  /** 오늘의 소문을 듣는다. 골목에서도 건물 안에서도 들을 수 있다 */
  | { readonly kind: 'rumor'; readonly id: RumorId }
  | { readonly kind: 'chat'; readonly id: TalkerId }
  /** 건물의 문 */
  | { readonly kind: 'enter'; readonly id: RoomId }
  | { readonly kind: 'exit' }
  /** 건물 안에 있는 사람 */
  | { readonly kind: 'guest'; readonly id: RoomGuestId }
  /** 가게에서 새미와 재료를 손질한다 */
  | { readonly kind: 'prep' }
  /** 가게 입간판을 내놓고 오늘 장사를 연다 */
  | { readonly kind: 'open' };

/** 말을 걸거나 만질 수 있는 것 */
export interface Spot {
  readonly target: StrollTarget;
  readonly x: number;
  /** 머리 위에 띄울 표시. 없으면 null */
  readonly mark: Exclude<AlleyMark, 'scared'> | null;
}

/** 골목에 나와 있는 사람들 */
export interface StreetPeople {
  /** 아직 안 들은 메인 이야기를 하러 나온 사람 */
  readonly storyPerson: StoryPersonId | null;
  /** 볼일이 있어 나온 이웃. 아직 걸어오는 중이면 null */
  readonly caller: Caller['person'] | null;
  readonly xOf: (id: CastId) => number;
}

/** 골목에서 누를 수 있는 것들. 표시가 있는 것이 앞에 온다 */
export function streetSpots(
  journey: Journey,
  { storyPerson, caller, xOf }: StreetPeople,
): readonly Spot[] {
  const story: Spot[] = storyPerson
    ? [{ target: { kind: 'main' }, x: xOf(storyPerson), mark: 'main' }]
    : [];
  const things = todaysErrands(journey)
    .filter(({ errand }) => errand.room === null && errand.from === null)
    .map(errandSpot);
  const people = [...RESIDENT_IDS, ...(caller ? [caller] : [])]
    // 메인 이야기를 하러 나온 사람은 그 이야기부터 한다
    .filter((id) => id !== storyPerson)
    .map((id): Spot => ({ ...greeting(journey, id), x: xOf(id) }));
  const spots = [...story, ...things, ...people];
  return [
    ...spots.filter(({ mark }) => mark !== null),
    ...spots.filter(({ mark }) => mark === null),
    ...ROOM_IDS.map((id): Spot => ({
      target: { kind: 'enter', id },
      x: ROOMS[id].doorX,
      mark: doorMark(journey, id),
    })),
  ];
}

/** 그 이웃에게 걸 수 있는 말 하나 */
type TalkOption = Pick<Spot, 'target' | 'mark'>;

/**
 * 그 이웃을 누르면 할 것과 머리 위의 표시. 이미 들어 본 부탁은 새 소식이 아니라서,
 * 다시 묻기는 해도 표시는 소문이나 도울 일이나 속 이야기에 양보한다
 */
function greeting(journey: Journey, person: TalkerId): TalkOption {
  const [first, ...others] = talksWith(journey, person);
  const { target } = first;
  if (target.kind !== 'favor' || !journey.morning.heardFavors.includes(target.id)) return first;
  const news = others.find(({ mark }) => mark !== null && mark !== 'locked');
  return { target, mark: news?.mark ?? first.mark };
}

/** 골목에서 그 이웃과 나눌 수 있는 것들. 누르면 맨 앞의 것을 하고, 맨 뒤는 언제나 수다다 */
export function talksWith(
  journey: Journey,
  person: TalkerId,
): readonly [TalkOption, ...TalkOption[]] {
  const friend = asFriend(person);
  const favor = friend && favorFrom(journey, friend);
  const rumor = rumorFrom(journey, person);
  const chat: TalkOption = { target: { kind: 'chat', id: person }, mark: null };
  const [first, ...others]: readonly TalkOption[] = [
    ...(favor && openFavors(journey).includes(favor)
      ? [{ target: { kind: 'favor', id: favor }, mark: 'favor' } as const]
      : []),
    // 듣기만 하면 되는 소문이 먼저다. 도울 일이 먼저면 횟수를 다 써야 들을 수 있다
    ...(rumor ? [{ target: { kind: 'rumor', id: rumor }, mark: 'rumor' } as const] : []),
    ...errandsWith(journey, person).map(errandSpot),
    ...(friend && hasHeartTalk(journey, friend)
      ? [{ target: { kind: 'heart', id: friend }, mark: 'heart' } as const]
      : []),
  ];
  return first ? [first, ...others, chat] : [chat];
}

/** 건물 안에 할 일이 있으면 그것부터 알리고, 없으면 아직 안 들은 소문이 있다고 알린다 */
function doorMark(journey: Journey, room: RoomId): Spot['mark'] {
  if (hasWork(journey, room)) return 'errand';
  return guestsIn(room).some(({ id }) => rumorFrom(journey, id) !== null) ? 'rumor' : null;
}

/** 건물 안에 지금 할 수 있는 일이 있는지 */
function hasWork(journey: Journey, room: RoomId): boolean {
  if (room === 'shop') return waitingPrep(journey) !== null;
  return todaysErrands(journey).some(({ errand, isOpen }) => errand.room === room && isOpen);
}

/** 건물 안에 있는 사람들과 선 자리 */
export function guestsIn(id: RoomId): readonly (RoomPlace & { readonly id: RoomGuestId })[] {
  const { guests }: Room = ROOMS[id];
  return ROOM_GUEST_IDS.flatMap((guest) => {
    const place = guests[guest];
    return place ? [{ ...place, id: guest }] : [];
  });
}

/** 건물 안에서 누를 수 있는 것들 */
export function roomSpots(journey: Journey, room: RoomId): readonly Spot[] {
  const { exit, sign }: Room = ROOMS[room];
  const errands = todaysErrands(journey).filter(({ errand }) => errand.room === room);
  return [
    ...errands.map(errandSpot),
    ...guestsIn(room)
      .filter(({ id }) => !errands.some(({ errand }) => errand.from === id))
      .map((guest) => guestSpot(journey, guest)),
    { target: { kind: 'exit' }, x: exit.x, mark: null },
    ...(sign ? [{ target: { kind: 'open' }, x: sign.x, mark: null } as const] : []),
  ];
}

/** 새미는 재료를 손질하기 전에는 그것부터 하자고 한다 */
function guestSpot(
  journey: Journey,
  { id, x }: { readonly id: RoomGuestId; readonly x: number },
): Spot {
  if (id === 'saemi' && waitingPrep(journey) !== null) {
    return { target: { kind: 'prep' }, x, mark: 'errand' };
  }
  const rumor = rumorFrom(journey, id);
  if (rumor) return { target: { kind: 'rumor', id: rumor }, x, mark: 'rumor' };
  return { target: { kind: 'guest', id }, x, mark: null };
}

const errandSpot = ({ id, isOpen }: ReturnType<typeof todaysErrands>[number]): Spot => ({
  target: { kind: 'errand', id },
  x: ERRANDS[id].x,
  mark: isOpen ? 'errand' : 'locked',
});
