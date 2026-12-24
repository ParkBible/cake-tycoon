import type { StoryPersonId } from '../../data/alley/cast';
import { ERRANDS, type ErrandId } from '../../data/alley/errands';
import {
  ROOMS,
  ROOM_GUEST_IDS,
  ROOM_IDS,
  type RoomGuestId,
  type RoomId,
} from '../../data/alley/rooms';
import { RESIDENT_IDS, type ResidentId } from '../../data/alley/smallTalk';
import { ALLEY_PLACES } from '../../data/alley/street';
import { todaysErrands, type Journey } from './journey';
import type { CastId } from './streetCast';

export type StrollTarget =
  | { readonly kind: 'main' }
  | { readonly kind: 'errand'; readonly id: ErrandId }
  | { readonly kind: 'chat'; readonly id: ResidentId }
  /** 가게 문. 오늘 장사를 준비한다 */
  | { readonly kind: 'door' }
  /** 다른 건물의 문 */
  | { readonly kind: 'enter'; readonly id: RoomId }
  /** 건물 안에 있는 사람 */
  | { readonly kind: 'guest'; readonly id: RoomGuestId }
  | { readonly kind: 'exit' };

/** 말을 걸거나 만질 수 있는 것 */
export interface Spot {
  readonly target: StrollTarget;
  readonly x: number;
  /** 머리 위에 띄울 표시. 없으면 null */
  readonly mark: 'main' | 'errand' | 'locked' | null;
}

/** 골목에서 누를 수 있는 것들. storyPerson은 아직 안 들은 메인 이야기를 하러 나온 사람 */
export function streetSpots(
  journey: Journey,
  storyPerson: StoryPersonId | null,
  xOf: (id: CastId) => number,
): readonly Spot[] {
  const errands = todaysErrands(journey);
  const outdoors = errands.filter(({ errand }) => errand.room === null);
  const busy = new Set<CastId | null>([storyPerson, ...outdoors.map(({ errand }) => errand.from)]);
  return [
    ...(storyPerson
      ? [{ target: { kind: 'main' }, x: xOf(storyPerson), mark: 'main' } as const]
      : []),
    ...outdoors
      // 메인 이야기를 하러 나온 사람은 그 이야기부터 한다
      .filter(({ errand }) => errand.from === null || errand.from !== storyPerson)
      .map(errandSpot),
    ...RESIDENT_IDS.filter((id) => !busy.has(id)).map((id): Spot => ({
      target: { kind: 'chat', id },
      x: xOf(id),
      mark: null,
    })),
    ...ROOM_IDS.map((id): Spot => ({
      target: { kind: 'enter', id },
      x: ROOMS[id].doorX,
      mark: errands.some(({ errand, isOpen }) => errand.room === id && isOpen) ? 'errand' : null,
    })),
    { target: { kind: 'door' }, x: ALLEY_PLACES.shop, mark: null },
  ];
}

/** 건물 안에서 누를 수 있는 것들 */
export function roomSpots(journey: Journey, room: RoomId): readonly Spot[] {
  const errands = todaysErrands(journey).filter(({ errand }) => errand.room === room);
  const { exit, guests } = ROOMS[room];
  return [
    ...errands.map(errandSpot),
    ...ROOM_GUEST_IDS.filter((id) => !errands.some(({ errand }) => errand.from === id)).map(
      (id): Spot => ({ target: { kind: 'guest', id }, x: guests[id].x, mark: null }),
    ),
    { target: { kind: 'exit' }, x: exit.x, mark: null },
  ];
}

const errandSpot = ({ id, isOpen }: ReturnType<typeof todaysErrands>[number]): Spot => ({
  target: { kind: 'errand', id },
  x: ERRANDS[id].x,
  mark: isOpen ? 'errand' : 'locked',
});
