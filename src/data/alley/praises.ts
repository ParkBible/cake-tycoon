import { bark, deokbae, mingu, saemi, teaGrandpa, type AlleyLine } from './script';
import type { ResidentId } from './smallTalk';

// 어제 장사가 어땠는지 아는 이웃이, 아침에 지나가는 민구를 불러 세우지 않고 말풍선으로 주고받는 말.
// 먼저 말을 걸면 같은 말을 대화창에서 듣는다

/** 어제 별을 하나도 못 땄는지, 목표는 넘었는지, 셋 다 땄는지 */
export const SHOP_OUTCOMES = ['missed', 'met', 'best'] as const;
export type ShopOutcome = (typeof SHOP_OUTCOMES)[number];

/** 어제 장사 이야기를 꺼내는 이웃. 여럿이 가까이 있으면 앞에 적은 사람부터 말한다 */
export const PRAISER_IDS = ['saemi', 'deokbae', 'tea-grandpa'] as const satisfies ResidentId[];
export type PraiserId = (typeof PRAISER_IDS)[number];

/** 말 대신 꼬리와 짖는 소리로 아는 척하는 보리까지 */
export const GREETER_IDS = [...PRAISER_IDS, 'bori'] as const;
export type GreeterId = (typeof GREETER_IDS)[number];

/** 2일차부터 차례로. 못 판 날에도 야단치는 사람은 없다 */
export const PRAISES: Readonly<
  Record<PraiserId, readonly Readonly<Record<ShopOutcome, readonly AlleyLine[]>>[]>
> = {
  saemi: [
    {
      missed: [
        saemi('첫날은 연습이야! 오늘이 진짜!', 'laugh'),
        mingu('…어제도 진짜였다.'),
        saemi('그럼 오늘은 진짜 진짜!', 'laugh'),
      ],
      met: [
        saemi('어제 목표 넘었어! 계산을 세 번이나 해 봤어!', 'laugh'),
        mingu('…나는 네 번.'),
        saemi('뭐야, 너도 좋았구나!', 'laugh'),
      ],
      best: [
        saemi('별 세 개!! 이럴 땐 뛰는 거야!', 'laugh'),
        mingu('…무릎.'),
        saemi('그럼 내가 네 몫까지 뛸게!', 'laugh'),
        mingu('…먼지 난다.'),
      ],
    },
    {
      missed: [
        saemi('어제는 힘들었지? 크림으로 덮어 버리자!'),
        mingu('…크림은 케이크에 바른다.'),
        saemi('그거야! 오늘은 케이크만 보고 가자!', 'laugh'),
      ],
      met: [
        saemi('어제 별 땄어! 몇 개든 똑같이 반짝여!', 'laugh'),
        mingu('…설마 냉장고에 붙였나.'),
        saemi('벌써 붙였지! 제일 잘 보이는 데!', 'laugh'),
      ],
      best: [
        saemi('별 세 개라고 외쳤더니 보리가 대답했어!', 'laugh'),
        mingu('…그래서 짖었나.'),
        saemi('딱 세 번! 별마다 한 번씩!', 'laugh'),
      ],
    },
  ],
  deokbae: [
    {
      missed: [
        deokbae('나도 장사 첫날엔 수박을 반 통밖에 못 팔았어요!'),
        mingu('…나머지 반 통은요.'),
        deokbae('내가 먹었죠! 맛있던데요?', 'stirred'),
      ],
      met: [
        deokbae('어제 케이크 상자가 트럭 앞을 줄줄이 지나가던데요!', 'stirred'),
        mingu('…상자가 걸어갔습니까.'),
        deokbae('하하! 사람이 들고 갔죠! 다들 입이 귀에 걸려서!', 'stirred'),
      ],
      best: [
        deokbae('어제 손님들이 접시까지 먹을 뻔했다면서요?', 'stirred'),
        mingu('…접시는 두고 갔습니다.'),
        deokbae('하하! 오늘은 접시를 꽉 붙들고 있어요!', 'stirred'),
      ],
    },
    {
      missed: [
        deokbae('딸기도 비 오는 날엔 안 달아요. 해 뜨면 달고!'),
        mingu('…오늘은 맑습니다.'),
        deokbae('거봐요! 오늘은 달 거예요!', 'stirred'),
      ],
      met: [
        deokbae('어제 트럭에 온 손님이 케이크 얘기만 했어요!'),
        mingu('…사과드리겠습니다.'),
        deokbae('사과는 왜 줘요! 사과는 나한테 많은데!', 'stirred'),
      ],
      best: [
        deokbae('"별 세 개!" 다 들렸어요! 나도 트럭에 써 붙일까요?', 'stirred'),
        mingu('…과일 트럭입니다.'),
        deokbae('그러니까 더 눈에 띄죠! 하하!', 'stirred'),
      ],
    },
  ],
  'tea-grandpa': [
    {
      missed: [
        teaGrandpa('차도 첫 물은 따라 버린다네.'),
        mingu('…어제가 첫 물입니까.'),
        teaGrandpa('암. 맛은 오늘부터야.', 'stirred'),
      ],
      met: [
        teaGrandpa('어제 그 집 불빛이 참 따뜻하더구먼.'),
        mingu('…전구를 갈았습니다.'),
        teaGrandpa('허허, 전구 얘기가 아닐세.', 'stirred'),
      ],
      best: [
        teaGrandpa('어제는 골목이 북적거려서 낮잠을 못 잤네.'),
        mingu('…죄송합니다.'),
        teaGrandpa('좋았다는 얘길세.', 'stirred'),
        mingu('…그럼 오늘도 못 주무십니다.'),
      ],
    },
    {
      missed: [
        teaGrandpa('어제는 한 판 진 게지. 판은 또 벌이면 되네.'),
        mingu('…오늘은 안 물러섭니다.'),
        teaGrandpa('암, 장기에 무르기는 없지.', 'stirred'),
      ],
      met: [
        teaGrandpa('케이크 냄새가 여기까지 오더군. 차 냄새가 졌네.'),
        mingu('…죄송합니다.'),
        teaGrandpa('봐준 걸세.', 'stirred'),
      ],
      best: [
        teaGrandpa('사장은 안 웃는데 케이크가 웃는다더군.'),
        mingu('…케이크는 얼굴이 없습니다.'),
        teaGrandpa('그러니 더 대단한 게지.', 'stirred'),
      ],
    },
  ],
};

/** 별 셋을 다 딴 다음 날의 보리. 아직 서먹하면 꼬리를 흔들다 들키고 시치미를 뗀다 */
export const BORI_PRAISES: {
  readonly stranger: readonly (readonly AlleyLine[])[];
  readonly friend: readonly AlleyLine[];
} = {
  stranger: [
    [bark('왈! 왈왈!'), mingu('…꼬리 봤다.'), bark('으르르…!')],
    [bark('왈…!'), mingu('…흔든 거 다 봤다.'), bark('…왈.')],
  ],
  friend: [bark('왈왈! 왈!'), mingu('…꼬리 떨어지겠다.')],
};

/** 어제 장사 이야기를 하는 때 */
export const GREETING = {
  /** 이만큼 가까워지면 부른다. 세로 화면에서도 얼굴이 보이는 거리다 */
  hearDistance: 80,
  /** 골목에 막 나왔을 때와, 앞의 이야기가 끝나거나 끊긴 뒤에 쉬는 시간 */
  pauseMs: 600,
  /** 말풍선 하나가 떠 있는 시간. 긴 말일수록 오래 떠 있다 */
  line: { baseMs: 1000, msPerChar: 90 },
} as const;
