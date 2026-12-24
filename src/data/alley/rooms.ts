// 골목에서 들어갈 수 있는 건물 안. 자리는 배경 그림(art/sprites/stage)과 같은 좌표로 적는다.
// 방은 가로 화면 하나 크기이고, 왼쪽 90까지는 말하는 사람의 큰 그림에 가려서 사람을 두지 않는다

export const ROOM_IDS = ['shop', 'teahouse'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** 찻집에 늘 있는 사람. 차를 우리면 한 잔씩 마신다 */
export const TEA_DRINKER_IDS = ['tea-grandpa', 'auntie', 'youth'] as const;
export type TeaDrinkerId = (typeof TEA_DRINKER_IDS)[number];
/** 찻집 단골. 찻상에 앉아서만 나와서 말할 때도 큰 그림이 없다 */
export type RegularId = Exclude<TeaDrinkerId, 'tea-grandpa'>;

/** 건물 안에서 말을 걸 수 있는 사람 */
export const ROOM_GUEST_IDS = ['saemi', ...TEA_DRINKER_IDS] as const;
export type RoomGuestId = (typeof ROOM_GUEST_IDS)[number];

export interface RoomPlace {
  readonly x: number;
  /** 말을 걸거나 문을 열 때 민구가 서는 자리 */
  readonly standX: number;
}

export interface Room {
  /** 골목에서 들어가는 문 앞. 나오면 여기 선다 */
  readonly doorX: number;
  readonly exit: RoomPlace;
  /** 막 들어온 민구가 서는 자리 */
  readonly enterX: number;
  /** 가구와 사람 앞을 가리지 않고 걸을 수 있는 범위 */
  readonly walkRange: { readonly min: number; readonly max: number };
  readonly guests: Readonly<Partial<Record<RoomGuestId, RoomPlace>>>;
  /** 문 옆의 입간판. 이걸 내놓으면 장사를 시작한다. 우리 가게에만 있다 */
  readonly sign?: RoomPlace;
}

export const ROOMS = {
  shop: {
    // 골목에서 민구가 가게 앞에 서는 자리(street.ts의 ALLEY_PLACES)와 같다
    doorX: 160,
    exit: { x: 274, standX: 272 },
    enterX: 270,
    walkRange: { min: 100, max: 288 },
    // 새미는 조리대 너머에 서 있다
    guests: { saemi: { x: 200, standX: 246 } },
    sign: { x: 309, standX: 284 },
  },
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
} as const satisfies Readonly<Record<RoomId, Room>>;
