import type { AbilityNeed } from '../../core/abilities';
import {
  bark,
  deokbae,
  meow,
  mingu,
  narrate,
  play,
  saemi,
  say,
  sundeok,
  teaGrandpa,
  type AlleyEvent,
  type AlleyLine,
  type GiftId,
} from './script';
import { ROOMS, type RoomId } from './rooms';
import { RESIDENT_XS, type ResidentId } from './smallTalk';
import { BREW_STORIES } from './teahouse';

/** 아침에 도울 수 있는 동네 일의 수. 하나 할 때마다 해가 조금씩 뜬다 */
export const ERRANDS_PER_MORNING = 3;

export const ERRAND_IDS = [
  'boxes',
  'kitten',
  'button',
  'run',
  'janggi',
  'pot',
  'bench',
  'sign',
  'bori',
  'truck',
  'brew',
] as const;
export type ErrandId = (typeof ERRAND_IDS)[number];

export interface Errand extends AlleyEvent {
  /** 이날부터 보인다. 한 번 하면 다시 나오지 않는다 */
  readonly fromDay: number;
  /** 날마다 한 번씩 다시 할 수 있는지 */
  readonly isDaily: boolean;
  /** 건물 안에서 하는 일이면 어디인지. 골목에서 하면 null */
  readonly room: RoomId | null;
  /** "!"가 뜨는 자리. 골목이나 그 건물 안의 좌표 */
  readonly x: number;
  /** 이 일을 부탁하는 이웃. 그 이웃을 눌러도 시작한다. 물건만 있는 일이면 null */
  readonly from: ResidentId | null;
  /** 민구가 꼭 서야 하는 자리. null이면 오던 쪽 옆에 선다 */
  readonly standX: number | null;
  /** 모자라면 회색 "!"로 보인다 */
  readonly need: AbilityNeed | null;
  /** 아직 못 할 때 누르면 민구가 하는 생각. 뒤에 무엇이 모자란지 붙는다 */
  readonly lockedText: string | null;
}

const EVERY_ERRAND = {
  isDaily: false,
  room: null,
  from: null,
  standX: null,
  need: null,
  lockedText: null,
} as const;

/** 깨진 화분을 붙인다. 다 붙인 뒤에 벌어지는 일만 다르다 */
const mendPot = (...ending: readonly AlleyLine[]): AlleyEvent => ({
  opening: [
    say(
      narrate('문 닫은 빵집 앞에 화분 하나가 깨져 있다. 꽃은 아직 살아 있다.'),
      mingu('…붙이면 더 쓸 수 있겠는데.'),
    ),
    play('pot'),
  ],
  outcomes: [{ label: null, steps: [say(...ending)], gain: 'dexterity', gift: null }],
});
/**
 * 할머니가 옆에 나와 있는 날의 화분. 위층 커튼 뒤에 있어야 할 사람이라 커튼은 흔들리지 않는다.
 * 할머니가 빵집 주인이라는 것은 5일차까지 비밀이다 (PLAN2.md 5장)
 */
export const POT_WHILE_WATCHED = mendPot(
  narrate('화분을 붙이고 흙을 다시 담았다. 할머니가 곁눈으로 보다가 얼른 고개를 돌렸다.'),
  sundeok('…안 봤어.', 'stirred'),
  mingu('…아무 말도 안 했습니다.'),
);

export const ERRANDS: Readonly<Record<ErrandId, Errand>> = {
  boxes: {
    ...EVERY_ERRAND,
    fromDay: 1,
    x: RESIDENT_XS.deokbae,
    from: 'deokbae',
    opening: [
      say(
        deokbae('아이고, 허리야. 수박 상자는 왜 이렇게 무거운지….'),
        mingu('상자, 내려 드리겠습니다.'),
        deokbae('어어, 사장님! 손 다치면 케이크는 어쩌려고요!', 'stirred'),
        mingu('상자는 손이 아니라 허리로 듭니다.'),
      ),
      play('boxes'),
    ],
    outcomes: [
      {
        label: null,
        steps: [
          say(
            deokbae('그 많은 걸 눈 깜짝할 사이에…! 보기보다 좋은 분이셨네.', 'stirred'),
            mingu('보기에는 어떤데요.'),
          ),
        ],
        gain: 'stamina',
        gift: null,
      },
    ],
  },
  kitten: {
    ...EVERY_ERRAND,
    fromDay: 1,
    x: 556,
    opening: [say(narrate('가로등 위에서 새끼 고양이가 바들바들 떨고 있다.'), meow('야옹….'))],
    outcomes: [
      {
        label: '가만히 손을 내민다',
        steps: [
          say(narrate('한참 만에 고양이가 민구의 손바닥으로 폴짝 뛰어내렸다.'), mingu('…가볍네.')),
        ],
        gain: 'kindness',
        gift: null,
      },
      {
        label: '가로등을 타고 오른다',
        steps: [
          say(
            narrate('민구가 가로등을 번쩍 타고 올랐다. 고양이는 민구 머리를 밟고 내려갔다.'),
            mingu('…….'),
          ),
        ],
        gain: 'stamina',
        gift: null,
      },
    ],
  },
  button: {
    ...EVERY_ERRAND,
    fromDay: 1,
    x: RESIDENT_XS.saemi,
    from: 'saemi',
    opening: [
      say(
        saemi('어, 앞치마 단추 떨어졌다! 네가 달아 볼래? 케이크 장식도 결국 손끝으로 하는 거야.'),
        mingu('…바늘이 너무 작다.'),
        saemi('네 손이 큰 거야. 바늘이 노란 칸에 왔을 때 눌러 봐!', 'laugh'),
      ),
      play('button'),
    ],
    outcomes: [
      {
        label: null,
        steps: [
          say(
            saemi('세 땀 만에 달았네! 조금 삐뚤어도 귀여워.', 'laugh'),
            mingu('…챔피언전보다 어렵다.'),
          ),
        ],
        gain: 'dexterity',
        gift: null,
      },
    ],
  },
  run: {
    ...EVERY_ERRAND,
    fromDay: 1,
    isDaily: true,
    x: 724,
    standX: 724,
    opening: [
      say(
        narrate('밤새 비가 왔는지 길에 물웅덩이가 남아 있다. 새벽 공기가 시원하다.'),
        mingu('가게까지 가볍게 뛴다. 무릎이 놀라지 않을 만큼만.'),
      ),
      play('run'),
    ],
    outcomes: [
      {
        label: null,
        steps: [say(mingu('…후. 이 정도는 괜찮네.'))],
        gain: 'stamina',
        gift: null,
      },
    ],
  },
  janggi: {
    ...EVERY_ERRAND,
    fromDay: 2,
    x: RESIDENT_XS['tea-grandpa'],
    from: 'tea-grandpa',
    opening: [
      say(
        teaGrandpa('흠, 이 수가 맞나…. 어이, 거기 덩치. 자네라면 어디에 두겠나?'),
        narrate('할아버지가 혼자 장기를 두고 있다. 맞은편 의자가 비어 있다.'),
      ),
    ],
    outcomes: [
      {
        label: '차를 앞으로 민다',
        steps: [
          say(
            teaGrandpa('옳거니! 덩치는 산만 한데 손끝은 야무지구먼.', 'stirred'),
            mingu('…이긴 겁니까?'),
          ),
        ],
        gain: 'dexterity',
        gift: null,
      },
      {
        label: '말없이 마주 앉는다',
        steps: [
          say(
            narrate('둘은 아무 말 없이 차 한 잔을 다 마셨다.'),
            teaGrandpa('조용한 손님이 제일 좋은 손님이지. 또 오게.'),
          ),
        ],
        gain: 'kindness',
        gift: null,
      },
    ],
  },
  pot: {
    ...EVERY_ERRAND,
    fromDay: 2,
    x: 822,
    ...mendPot(
      narrate('화분을 붙이고 흙을 다시 담았다. 그때 위층 커튼이 살짝 흔들렸다.'),
      mingu('…누가 있나?'),
    ),
  },
  bench: {
    ...EVERY_ERRAND,
    fromDay: 3,
    x: 608,
    standX: 604,
    opening: [
      say(
        narrate('정류장 의자가 삐걱거린다. 버스를 기다리는 사람이 앉지도 못하고 서 있다.'),
        mingu('…….'),
      ),
    ],
    outcomes: [
      {
        label: '나사를 조인다',
        steps: [
          say(
            narrate('민구가 손끝으로 나사를 조이자 의자가 조용해졌다.'),
            mingu('…이제 앉으셔도 됩니다.'),
          ),
        ],
        gain: 'dexterity',
        gift: null,
      },
      {
        label: '옆에서 같이 기다린다',
        steps: [
          say(
            narrate('한참 만에 그 사람이 먼저 입을 열었다. "…버스, 늦네요."'),
            mingu('그러네요.'),
          ),
        ],
        gain: 'kindness',
        gift: null,
      },
    ],
  },
  sign: {
    ...EVERY_ERRAND,
    fromDay: 1,
    x: 500,
    need: { ability: 'dexterity', level: 3 },
    lockedText: '찻집 간판이 기울었다. 섣불리 만지면 더 망가질 것 같다.',
    opening: [
      say(
        teaGrandpa('저 간판이 기운 지 삼 년째라네. …고쳐 주겠다고? 그 손으로?'),
        mingu('…살살 하겠습니다.'),
      ),
      play('sign'),
    ],
    outcomes: [
      {
        label: null,
        steps: [
          say(
            teaGrandpa('허허, 반듯하구먼! 우리 손님들한테 자네 가게 이야기를 해 두지.', 'stirred'),
          ),
        ],
        gain: null,
        gift: 'teaguests',
      },
    ],
  },
  bori: {
    ...EVERY_ERRAND,
    fromDay: 1,
    x: RESIDENT_XS.bori,
    from: 'bori',
    need: { ability: 'kindness', level: 2 },
    lockedText: '강아지가 으르렁거린다. 지금 다가가면 더 무서워할 것 같다.',
    opening: [
      say(bark('으르르…. 왈!'), narrate('골목 강아지 보리가 꼬리를 내리고 민구를 올려다본다.')),
    ],
    outcomes: [
      {
        label: '쪼그려 앉아 기다린다',
        steps: [
          say(
            narrate('한참 지나자 보리가 먼저 다가와 민구의 손등을 핥았다.'),
            mingu('…그래. 나도 반갑다.'),
          ),
        ],
        gain: null,
        gift: 'bori',
      },
      {
        label: '간식을 바닥에 놓는다',
        steps: [
          say(
            narrate('보리는 킁킁 냄새를 맡더니 간식을 날름 먹고 꼬리를 흔들었다.'),
            bark('왈!'),
            mingu('…더 줄까?'),
          ),
        ],
        gain: null,
        gift: 'bori',
      },
    ],
  },
  truck: {
    ...EVERY_ERRAND,
    fromDay: 3,
    x: 356,
    standX: 412,
    need: { ability: 'stamina', level: 7 },
    lockedText: '트럭 바퀴가 도랑에 빠졌다. 지금 힘으로는 꿈쩍도 안 한다.',
    opening: [
      say(
        deokbae('사장님! 바퀴가 도랑에 빠졌어요. 혼자서는 꿈쩍도 안 해!', 'stirred'),
        mingu('비켜 계십시오.'),
      ),
      play('truck'),
    ],
    outcomes: [
      {
        label: null,
        steps: [say(deokbae('우와, 진짜 밀었어! 이거 가져가요. 새벽에 딴 딸기예요!', 'stirred'))],
        gain: null,
        gift: 'strawberry',
      },
    ],
  },
  /** 찻집에서 차를 우린다. 올 때마다 이야기가 달라서, 두 번째부터는 BREW_STORIES에서 꺼낸다 */
  brew: {
    ...EVERY_ERRAND,
    ...BREW_STORIES[0],
    fromDay: 1,
    isDaily: true,
    room: 'teahouse',
    ...ROOMS.teahouse.guests['tea-grandpa'],
    from: 'tea-grandpa',
  },
};

/** 그날 장사에 보태는 것. 초기값이고 자동 플레이어로 맞춘다 */
export const GIFT_EFFECTS = {
  /** 딸기를 올린 케이크마다 더 받는 돈 */
  strawberryBonus: 5,
  /** 손님의 하트 하나가 버티는 시간에 곱한다 */
  teaGuestPatienceScale: 1.35,
  /** 남은 하트 하나마다 더 받는 팁 */
  boriTipPerHeart: 0.6,
} as const;

/** name은 오늘의 준비에서 설명과 붙지 않게 다섯 글자 안팎으로 짓는다 */
export const GIFTS: Readonly<Record<GiftId, { readonly name: string; readonly help: string }>> = {
  strawberry: {
    name: '새벽 딸기',
    help: `딸기 케이크를 ${GIFT_EFFECTS.strawberryBonus} 더 비싸게 팔아요`,
  },
  teaguests: { name: '찻집 손님', help: '느긋해서 더 오래 기다려 줘요' },
  bori: { name: '가게 앞 보리', help: '구경하던 손님이 팁을 더 줘요' },
};
