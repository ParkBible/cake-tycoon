import type { AnimalId, NeighborId } from './cast';
import { bark, deokbae, mingu, narrate, saemi, teaGrandpa, type AlleyLine } from './script';

/** 늘 골목에 있어서, 부탁이 없을 때도 말을 걸 수 있는 이웃 */
export const RESIDENT_IDS = ['saemi', 'deokbae', 'tea-grandpa', 'bori'] as const;
export type ResidentId = Extract<NeighborId | AnimalId | 'saemi', (typeof RESIDENT_IDS)[number]>;

/** 골목에 서 있는 자리. 골목 좌표 */
export const RESIDENT_XS: Readonly<Record<ResidentId, number>> = {
  saemi: 214,
  deokbae: 300,
  'tea-grandpa': 440,
  bori: 656,
};

/** 부탁이 없을 때 누르면 하는 말. 1일차부터 차례로이고, 날마다 민구를 덜 무서워한다 */
export const SMALL_TALK: Readonly<Record<ResidentId, readonly (readonly AlleyLine[])[]>> = {
  saemi: [
    [saemi('준비됐으면 가게 문을 눌러! 처음이니까 천천히 해도 돼.')],
    [saemi('초코 시트가 들어왔어! 오늘부터 말풍선 색을 잘 보고 구워야 해.')],
    [saemi('오늘부터 크림 위에 딸기도 올려! 손이 더 가는 만큼 비싸게 팔 수 있어.')],
  ],
  deokbae: [
    [deokbae('바, 반갑습니다. 하하…. (눈을 안 마주친다)')],
    [deokbae('어제 그 가게, 진짜로 케이크를 팔더라고요? 난 또….')],
    [deokbae('사장님 나오셨네! 오늘 딸기가 아주 좋아요.')],
  ],
  'tea-grandpa': [
    [teaGrandpa('…….'), mingu('…….')],
    [teaGrandpa('젊은 사람이 일찍도 나왔구먼.')],
    [teaGrandpa('케이크랑 차는 잘 어울리지. 한번 들르겠네.')],
  ],
  bori: [[bark('왈! 왈왈!')], [bark('으르르….')], [bark('왈?')]],
};

/** 보리와 친해진 뒤에 쓰다듬으면 */
export const BORI_FRIEND_TALK: readonly AlleyLine[] = [
  bark('왈! 왈!'),
  narrate('보리가 꼬리를 살랑살랑 흔든다.'),
];
