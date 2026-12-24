import type { StoryPersonId } from '../../data/alley/cast';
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
import { RESIDENT_IDS, type ResidentId } from '../../data/alley/smallTalk';
import { todaysErrands, waitingPrep, type Journey } from './journey';
import { asFriend, favorFrom, hasHeartTalk, openFavors } from './neighbors';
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
  readonly mark: 'main' | 'errand' | 'locked' | 'favor' | 'heart' | null;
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
    .flatMap((id): Spot[] =>
      talksWith(journey, id)
        .slice(0, 1)
        .map((talk) => ({ ...talk, x: xOf(id) })),
    );
  const spots = [...story, ...things, ...people];
  return [
    ...spots.filter(({ mark }) => mark !== null),
    ...spots.filter(({ mark }) => mark === null),
    ...ROOM_IDS.map((id): Spot => ({
      target: { kind: 'enter', id },
      x: ROOMS[id].doorX,
      mark: hasWork(journey, id) ? 'errand' : null,
    })),
  ];
}

/** 골목에서 그 이웃과 나눌 수 있는 것들. 누르면 맨 앞의 것을 하고, 맨 뒤는 언제나 수다다 */
export function talksWith(
  journey: Journey,
  person: TalkerId,
): readonly Pick<Spot, 'target' | 'mark'>[] {
  const favor = favorFrom(journey, person);
  const friend = asFriend(person);
  return [
    ...(favor && openFavors(journey).includes(favor)
      ? [{ target: { kind: 'favor', id: favor }, mark: 'favor' } as const]
      : []),
    ...todaysErrands(journey)
      .filter(({ errand }) => errand.room === null && errand.from === person)
      .map(errandSpot),
    ...(friend && hasHeartTalk(journey, friend)
      ? [{ target: { kind: 'heart', id: friend }, mark: 'heart' } as const]
      : []),
    { target: { kind: 'chat', id: person }, mark: null },
  ];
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
  return { target: { kind: 'guest', id }, x, mark: null };
}

const errandSpot = ({ id, isOpen }: ReturnType<typeof todaysErrands>[number]): Spot => ({
  target: { kind: 'errand', id },
  x: ERRANDS[id].x,
  mark: isOpen ? 'errand' : 'locked',
});
