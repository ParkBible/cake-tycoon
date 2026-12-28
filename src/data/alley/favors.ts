import type { Favor } from '../../core/favor';
import type { FriendId } from './neighbors';
import { deokbae, mingu, narrate, sundeok, teaGrandpa, type AlleyLine } from './script';
import { ALLEY_PLACES } from './street';

// 이웃이 그날 장사에 거는 부탁. 규칙은 1판의 "오늘의 부탁"과 같고, 하루에 하나만 맡는다

export const FAVOR_IDS = ['ripe-strawberries', 'empty-chairs', 'seven-in-a-row'] as const;
export type FavorId = (typeof FAVOR_IDS)[number];

export interface NeighborFavor {
  readonly from: FriendId;
  /** 이날 메인 이야기를 마치면 들을 수 있다 */
  readonly day: number;
  /** 수는 대사에도 글자로 적혀 있다. 하나를 고치면 둘 다 고친다 (tests/data/alley/favors.test.ts) */
  readonly favor: Favor;
  /** 처음 말을 걸었을 때 */
  readonly request: readonly AlleyLine[];
  /** 미룬 뒤에 다시 말을 걸었을 때 */
  readonly reminder: readonly AlleyLine[];
  /** 맡겠다는 대답. 처음에도 다시 들었을 때도 고른다. 버튼에는 뒤에 받을 돈이 붙는다 */
  readonly yes: string;
  readonly thanks: readonly AlleyLine[];
  /** 더 둘러보겠다고 하면 */
  readonly noHurry: readonly AlleyLine[];
  /** 맡은 뒤에 말을 걸면 수다보다 먼저 하는 말 */
  readonly cheer: readonly AlleyLine[];
  /** 다른 이웃의 부탁을 맡은 뒤에 말을 걸면 수다보다 먼저 하는 말. 이 부탁을 들은 적이 없어도 말이 되어야 한다 */
  readonly tooLate: readonly AlleyLine[];
  /** 문을 열기 전에 새미가 하는 말 */
  readonly briefing: string;
}

/** 미룰 때 고르는 말. 처음 들었을 때와 다시 들었을 때 */
export const LATER_LABELS = {
  first: '"더 둘러보고 오겠습니다."',
  again: '"아직입니다."',
} as const;
/** 미룬 부탁 말고 그 이웃의 동네 일을 먼저 하겠다고 고르는 말 */
export const HELP_INSTEAD_LABEL = '"다른 일을 돕겠습니다."';
/** 부탁을 처음 듣는 아침에 고르기 전에 알려 준다 */
export const ONE_FAVOR_NOTE = narrate(
  '부탁은 하루에 하나만 맡을 수 있다. 다 들어 보고 골라도 된다.',
);

/**
 * 어렵기는 자동 플레이어로 쟀다 (tests/data/alley/balance.test.ts). 차를 배워서 손님이 늘어난 날에도
 * 딸기와 솜씨는 보통 빠르기면 거의 해내고, 의자는 손이 빨라야 해서 돈을 더 준다
 */
export const FAVORS: Readonly<Record<FavorId, NeighborFavor>> = {
  'ripe-strawberries': {
    from: 'deokbae',
    day: 3,
    favor: {
      goal: { kind: 'sell', ingredient: { kind: 'topping', id: 'strawberry' }, count: 8 },
      reward: 25,
    },
    request: [
      deokbae('아 참, 사장님! 큰일 났어요. 오늘 새벽 시장 딸기가 너무 예뻐서 그만….', 'stirred'),
      narrate('트럭 뒤가 온통 딸기 상자였다.'),
      mingu('…몇 상자입니까.'),
      deokbae('세지 마요. 세면 무서워져요. 딸기는 하루만 지나도 무르는데….'),
      deokbae('딸기 케이크를 여덟 개만 팔아 줘요. 먹어 본 사람들이 트럭으로 올 거예요!', 'stirred'),
    ],
    reminder: [deokbae('딸기, 생각해 봤어요? 지금도 무르고 있어요. 지금도!')],
    yes: '"맡겨 주십시오."',
    thanks: [
      deokbae('진짜죠?! 이건 우리 둘만의 작전이에요. 작전 이름은… 딸기!', 'stirred'),
      mingu('…그대로네요.'),
      deokbae('그래야 안 까먹죠!'),
    ],
    noHurry: [deokbae('그럼요, 그럼요! 딸기는 어디 안 가요. …무르기는 하지만요.')],
    cheer: [deokbae('작전 이름, 안 잊었죠? 딸기!'), mingu('…잊을 수가 없습니다.')],
    tooLate: [
      deokbae('다른 부탁을 맡았다면서요? 아이고, 우리 딸기 어쩌나!', 'stirred'),
      deokbae('잼이나 끓이죠, 뭐. …진짜 끓일까?'),
    ],
    briefing: '딸기 케이크를 여덟 개나? 좋아, 딸기를 네 손 닿는 데 둘게!',
  },
  'empty-chairs': {
    from: 'tea-grandpa',
    day: 3,
    favor: { goal: { kind: 'no-loss' }, reward: 35 },
    request: [
      teaGrandpa('자네 가게에 손님 의자가 셋이지.'),
      mingu('…네.'),
      teaGrandpa('나는 빈 의자를 오래 봤네. 다 같은 빈 의자가 아닐세.'),
      mingu('…뭐가 다릅니까.'),
      teaGrandpa('손님이 기다리다 그냥 일어난 의자가 제일 쓸쓸해 보이거든.'),
      teaGrandpa('오늘은 한 사람도 빈속으로 돌려보내지 않으면 좋겠구먼. …쉽지는 않을 걸세.'),
    ],
    reminder: [teaGrandpa('의자 이야기, 생각해 봤나.')],
    yes: '"그렇게 하겠습니다."',
    thanks: [
      teaGrandpa('시원시원하구먼. 의자들이 좋아하겠어.', 'stirred'),
      mingu('…의자가 좋아합니까.'),
      teaGrandpa('오래 앉아 보면 알게 되네.'),
    ],
    noHurry: [teaGrandpa('그러게. 급할 것 없네. 의자는 도망 안 가니까.')],
    cheer: [teaGrandpa('너무 애쓰지는 말게. …아니, 조금은 애써 주게.')],
    tooLate: [teaGrandpa('벌써 누구랑 약속했구먼. 약속은 하나씩 지키는 게 맞지.')],
    briefing: '한 명도 안 놓치기? 그럼 하트가 적은 손님부터 챙기자!',
  },
  'seven-in-a-row': {
    from: 'sundeok',
    day: 3,
    favor: { goal: { kind: 'combo', count: 7 }, reward: 20 },
    request: [
      narrate('할머니는 문 닫은 빵집을 가만히 바라보고 있었다. 오늘은 보따리가 없었다.'),
      mingu('오늘은 짐이 없으십니까.'),
      sundeok('없어. 너는 짐이 없으면 인사도 안 해?'),
      mingu('…안녕하십니까.'),
      sundeok('달걀은 다 썼어. 서른 알.'),
      mingu('…하루 만에요?', 'surprised'),
      sundeok('묻는 것도 많다. 하나 시킬 게 있어. 케이크를 일곱 번 잇따라 제대로 내 봐.'),
      mingu('일곱 번이요?'),
      sundeok('한 번은 운이고, 두 번은 우연이야. 일곱 번이면 그건 솜씨지.'),
    ],
    reminder: [sundeok('왜 또 왔어. …할 거야, 말 거야.')],
    yes: '"해 보겠습니다."',
    thanks: [
      sundeok('해 보지 말고, 해.'),
      mingu('…보러 오십니까.'),
      sundeok('안 가. 안 가 봐도 알아. 나오는 사람들 얼굴에 다 쓰여 있어.'),
    ],
    noHurry: [sundeok('기다린다는 말은 안 했어. …빨리 와.')],
    cheer: [
      sundeok('사탕은 먹었어?'),
      mingu('먹었습니다. 껍질은 있습니다.'),
      sundeok('…껍질은 버려. 별걸 다 모으네.', 'stirred'),
    ],
    tooLate: [sundeok('남의 부탁을 먼저 맡았어? 그럼 그거나 제대로 해.')],
    briefing: '일곱 번 잇따라? 누가 그런 부탁을 해? …빵을 좀 아시는 분이네.',
  },
};

/** 늘 골목에 있지는 않고, 그날 메인 이야기가 끝나면 볼일이 있어 나오는 이웃 */
export interface Caller {
  readonly person: 'sundeok';
  readonly day: number;
  /** 서는 자리와 바라보는 데. 골목 좌표 */
  readonly x: number;
  readonly looksAtX: number;
  /** 부탁이 없을 때 누르면 하는 말 */
  readonly talk: readonly AlleyLine[];
}
export const CALLERS: readonly Caller[] = [
  {
    person: 'sundeok',
    day: 3,
    x: 790,
    looksAtX: ALLEY_PLACES.bakery,
    talk: [
      sundeok('버터는 바꿨어?'),
      mingu('…바꿨습니다. 두 번째로 싼 걸로.'),
      sundeok('쯧.'),
      narrate('그래도 어제보다 짧은 "쯧"이었다.'),
    ],
  },
];
