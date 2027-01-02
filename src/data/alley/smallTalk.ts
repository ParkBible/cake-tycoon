import type { AnimalId, NeighborId } from './cast';
import { bark, deokbae, mingu, narrate, saemi, teaGrandpa, type AlleyLine } from './script';

/** 늘 골목에 있어서, 부탁이 없을 때도 말을 걸 수 있는 이웃 */
export const RESIDENT_IDS = ['saemi', 'deokbae', 'tea-grandpa', 'bori'] as const;
export type ResidentId = Extract<NeighborId | AnimalId | 'saemi', (typeof RESIDENT_IDS)[number]>;

/** 골목에 서 있는 자리. 골목 좌표. 다른 이웃과 말하는 민구가 사이에 설 만큼 떨어져 선다 */
export const RESIDENT_XS: Readonly<Record<ResidentId, number>> = {
  saemi: 124,
  deokbae: 300,
  'tea-grandpa': 440,
  bori: 656,
};

/** 부탁이 없을 때 누르면 하는 말. 1일차부터 차례로이고, 날마다 민구를 덜 무서워한다 */
export const SMALL_TALK: Readonly<Record<ResidentId, readonly (readonly AlleyLine[])[]>> = {
  saemi: [
    [
      saemi('준비됐으면 가게 문을 눌러! 처음이니까 천천히 해도 돼.'),
      mingu('…손님이 안 오면 어떡하지.'),
      saemi('그럼 내가 세 번 나갔다가 들어올게!', 'laugh'),
    ],
    [
      saemi('어제 그 쪽지, 맞춤법 고쳐서 냉장고에 붙여 놨어.', 'laugh'),
      mingu('…그걸 왜?'),
      saemi('또 오면 돌려주려고! 참, 더 둘러봐. 다들 은근히 너 기다리는 눈치야.'),
    ],
    [
      saemi('어제는 골목에서 세 명이나 안 도망갔어. 장족의 발전이야!', 'laugh'),
      mingu('…한 명은 신발 끈 묶던 거야.'),
      saemi('그럼 두 명! 그래도 발전이야.', 'laugh'),
    ],
  ],
  deokbae: [
    [
      deokbae('아까는 놀라서 미안했어요. 또 자릿세 내라는 줄 알고….'),
      mingu('…자주 와요?'),
      deokbae('사흘에 한 번이더니 이제는 날마다요. 사과도 세 개씩 집어 가고. 어휴.'),
    ],
    [
      deokbae('어제 그 딱밤, 골목 끝까지 들렸대요! 딱! 하고!', 'stirred'),
      mingu('…살살 했는데요.'),
      deokbae('그, 그게 살살이면 세게는 어떤 건데요…?', 'stirred'),
    ],
    [
      deokbae('들었어요? 어제는 제일 덩치 큰 녀석이 이마를 잡고 갔대요!', 'stirred'),
      mingu('…누가 그래요?'),
      deokbae('내가요! 아, 어제 떡은 맛있게 먹었어요? 방긋 케이크 대표님이 온 골목에 돌렸잖아요.'),
      mingu('…저희만 못 받았어요.'),
      deokbae('어라? 세상 친절한 분이 왜 그러셨지…. 자, 대신 딸기 하나 먹어 봐요!'),
    ],
  ],
  'tea-grandpa': [
    [teaGrandpa('…….'), mingu('…….'), narrate('둘은 한참 동안 말이 없었다. 이상하게 편했다.')],
    [
      teaGrandpa('딱밤이라. 나도 젊을 때는 장기에서 지면 딱밤 맞기를 했지.'),
      mingu('잘하셨어요?'),
      teaGrandpa('이마가 남아나질 않았네.', 'stirred'),
    ],
    [
      teaGrandpa('덩치 큰 사람이 있으니 골목이 든든하구먼.'),
      mingu('…저 케이크 가게 하는데요.'),
      teaGrandpa('케이크랑 차는 잘 어울리지. 한번 들르겠네.', 'stirred'),
      teaGrandpa('…어제 떡 돌리던 양반은 조심하게. 웃는 얼굴이 한 번도 안 바뀌더구먼.'),
      teaGrandpa('사람은 그럴 수가 없거든.'),
    ],
  ],
  bori: [
    [bark('왈! 왈왈!'), mingu('…안녕.'), bark('으르르….')],
    [bark('으르르….'), mingu('…어제도 봤잖아.'), bark('왈!')],
    [bark('왈?'), narrate('보리가 고개를 갸웃했다. 꼬리가 딱 한 번 흔들렸다.')],
  ],
};

/** 보리와 친해진 뒤에 쓰다듬으면 */
export const BORI_FRIEND_TALK: readonly AlleyLine[] = [
  bark('왈! 왈!'),
  narrate('보리가 꼬리를 살랑살랑 흔든다.'),
];
