import type { Neighbor } from '../../core/customer';
import type { Cake } from '../../core/order';
import type { CustomerLook } from '../customers';
import type { AlleySpeakerId } from './script';

// 골목에서 만난 사람이 케이크를 사러 오는 것. 보통 손님 한 명을 대신하고, 친한 만큼 오래 기다리고 팁을 더 준다

export const SHOP_GUEST_IDS = [
  'deokbae',
  'tea-grandpa',
  'auntie',
  'youth',
] as const satisfies AlleySpeakerId[];
export type ShopGuestId = (typeof SHOP_GUEST_IDS)[number];

/** 카운터 너머에 앉은 모습. 골목과 찻집에서 본 얼굴과 같다 */
export const SHOP_GUEST_LOOKS: Readonly<Record<ShopGuestId, CustomerLook>> = {
  deokbae: 'relaxed',
  'tea-grandpa': 'grandpa',
  auntie: 'bun',
  youth: 'messy',
};

/** 아직 케이크를 사러 올 때가 아닌 할머니와 유나, 그리고 할아버지를 닮은 얼굴. 모르는 손님으로 오면 그 사람이 온 줄 안다 */
export const LOOKALIKES: readonly CustomerLook[] = ['granny', 'student', 'grandpa'];

/** 올 때마다 시키는 케이크. 외워 두면 미리 만들 수 있다. 토핑은 토핑을 파는 날부터 올린다 */
export const USUAL_CAKES: Readonly<Partial<Record<ShopGuestId, Cake>>> = {
  deokbae: { sheet: 'vanilla', cream: 'fresh', topping: 'strawberry' },
  'tea-grandpa': { sheet: 'choco', cream: 'choco', topping: 'strawberry' },
};

/** 하트 하나마다 보통 손님보다 더 기다려 주는 만큼과 더 주는 팁. 1이면 두 배다 */
export const HEART_PERKS = { patience: 0.2, tip: 0.5 } as const;

type GuestWords = Neighbor['words'];

export interface ShopGuest {
  readonly id: ShopGuestId;
  readonly day: number;
  /** 문을 열고 이만큼 지난 뒤 처음 오는 보통 손님을 대신한다. 상구파가 오는 때와 겹치지 않게 골랐다 (visits.ts) */
  readonly atMs: number;
  /** 그날 아침 찻집에서 차를 우렸을 때만 오는지 */
  readonly needsBrew: boolean;
  /** 하트가 없을 때부터 차례로. 그날까지 찰 수 있는 데까지만 적는다 */
  readonly words: readonly [GuestWords, ...GuestWords[]];
}

const DEOKBAE_LEAVING = '트럭을 비워 둬서…!';
const GRANDPA_LEAVING = '허허, 바쁘구먼.';

/** 이른 날, 이른 때부터. 놓치거나 건너뛴 날이 있어도 말이 되게 적는다 */
export const SHOP_GUESTS: readonly ShopGuest[] = [
  {
    id: 'deokbae',
    day: 1,
    atMs: 60_000,
    needsBrew: false,
    words: [{ seated: '하얀 케이크 하나요!', served: '어? 맛있다…!', left: DEOKBAE_LEAVING }],
  },
  {
    id: 'auntie',
    day: 1,
    atMs: 74_000,
    needsBrew: true,
    words: [{ seated: '앞치마 보러 왔지!', served: '어머, 맛있네!', left: '어머, 바쁜가 봐!' }],
  },
  {
    id: 'deokbae',
    day: 2,
    atMs: 10_000,
    needsBrew: false,
    words: [
      { seated: '저기… 또 왔어요.', served: '음! 진짜 맛있어요.', left: DEOKBAE_LEAVING },
      { seated: '오늘은 안 놀랐어요!', served: '골목에 소문낼래요!', left: DEOKBAE_LEAVING },
    ],
  },
  {
    id: 'youth',
    day: 2,
    atMs: 78_000,
    needsBrew: true,
    words: [{ seated: '사, 살려… 케이크요!', served: '수첩에 적어야지!', left: '다, 다음에요…!' }],
  },
  {
    id: 'tea-grandpa',
    day: 3,
    atMs: 45_000,
    needsBrew: false,
    words: [
      { seated: '까만 걸로 주게.', served: '먹을 만하구먼.', left: GRANDPA_LEAVING },
      { seated: '나 왔네. 천천히.', served: '음, 좋구먼.', left: GRANDPA_LEAVING },
      { seated: '차는 챙겨 왔네.', served: '맛있구먼. 정말로.', left: GRANDPA_LEAVING },
    ],
  },
  {
    id: 'deokbae',
    day: 3,
    atMs: 62_000,
    needsBrew: false,
    words: [
      { seated: '딸기 올린 거로요!', served: '이게 내 딸기라고…?', left: DEOKBAE_LEAVING },
      { seated: '오늘은 딸기도요!', served: '내 딸기 출세했네!', left: DEOKBAE_LEAVING },
      { seated: '늘 시키던 거에 딸기!', served: '거스름돈은 됐어요!', left: DEOKBAE_LEAVING },
    ],
  },
  {
    id: 'youth',
    day: 3,
    atMs: 92_000,
    needsBrew: true,
    words: [
      { seated: '면접 보고 왔어요!', served: '이제 숨이 쉬어져요!', left: '버스 놓치겠다…!' },
    ],
  },
];
