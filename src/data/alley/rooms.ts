// 골목에서 들어갈 수 있는 건물 안. 자리는 배경 그림(art/sprites/stage)과 같은 좌표로 적는다.
// 방은 가로 화면 하나 크기이고, 왼쪽 90까지는 말하는 사람의 큰 그림에 가려서 사람을 두지 않는다

export const ROOM_IDS = ['teahouse'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** 건물 안에서 말을 걸 수 있는 사람 */
export const ROOM_GUEST_IDS = ['tea-grandpa', 'auntie', 'youth'] as const;
export type RoomGuestId = (typeof ROOM_GUEST_IDS)[number];
/** 찻집 단골. 찻상에 앉아서만 나와서 말할 때도 큰 그림이 없다 */
export type RegularId = Exclude<RoomGuestId, 'tea-grandpa'>;

interface Place {
  readonly x: number;
  /** 말을 걸거나 문을 열 때 민구가 서는 자리 */
  readonly standX: number;
}

export interface Room {
  /** 골목에서 들어가는 문 앞. 나오면 여기 선다 */
  readonly doorX: number;
  readonly exit: Place;
  /** 막 들어온 민구가 서는 자리 */
  readonly enterX: number;
  /** 가구와 사람 앞을 가리지 않고 걸을 수 있는 범위 */
  readonly walkRange: { readonly min: number; readonly max: number };
  readonly guests: Readonly<Record<RoomGuestId, Place>>;
}

export const ROOMS: Readonly<Record<RoomId, Room>> = {
  teahouse: {
    doorX: 476,
    exit: { x: 94, standX: 100 },
    enterX: 108,
    walkRange: { min: 100, max: 230 },
    guests: {
      auntie: { x: 152, standX: 118 },
      youth: { x: 194, standX: 228 },
      'tea-grandpa': { x: 262, standX: 228 },
    },
  },
};
