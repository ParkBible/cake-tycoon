import { LEMON_CAKE } from '../music/lemonCake';
import { LONELY } from '../music/lonely';
import { MENU } from '../music/menu';
import type { MinguMood, SaemiMood } from '../people';
import type { Actor, StoryCut, StoryLine } from '../story';

// 문을 닫은 뒤의 짧은 이야기. 내일 아침이 궁금해지는 말로 끝낸다.
// 엔딩의 반전 때문에 새미는 말을 돌리기는 해도 거짓말은 하지 않는다 (PLAN2.md 4장)

const narrate = (text: string): StoryLine => ({ speaker: null, text });
const mingu = (text: string, mood: MinguMood = 'calm'): StoryLine => ({
  speaker: 'mingu',
  mood,
  text,
});
const saemi = (text: string, mood: SaemiMood = 'calm'): StoryLine => ({
  speaker: 'saemi',
  mood,
  text,
});

const AFTER_WORK: readonly Actor[] = [
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'saemi', pose: 'stand', spot: 'door' },
];

/** 1일차부터 차례로 */
export const EVENINGS: readonly (readonly StoryCut[])[] = [
  [
    {
      backdrop: 'warm-night',
      actors: AFTER_WORK,
      cake: null,
      music: LEMON_CAKE,
      lines: [
        saemi('첫날부터 고생했어! 참, 이거 너한테 온 거야.', 'laugh'),
        narrate('삐뚤빼뚤한 글씨가 적힌 엽서였다.'),
        narrate('"아저씨, 가게 다 지었어? 분홍색이야? 창문 옆에 앉을 데도 있어?" — 다온'),
        mingu('…….'),
        narrate('민구는 창가 자리에 "예약"이라고 쓴 종이를 세워 두었다.'),
        saemi('거기 제일 좋은 자리인데. 손님 안 받아?'),
        mingu('주인 있는 자리다.'),
      ],
    },
  ],
  [
    {
      backdrop: 'warm-night',
      actors: AFTER_WORK,
      cake: 'loaf',
      music: MENU,
      lines: [
        saemi('이 시간에 뭐 구워? …레몬 냄새다!', 'laugh'),
        mingu('병실에서 먹은 그거. 똑같이 만들어 보려고.'),
      ],
    },
    {
      backdrop: 'warm-night',
      actors: AFTER_WORK,
      cake: 'bitten',
      music: LONELY,
      lines: [
        narrate('한 입 먹은 민구가 포크를 내려놓았다.'),
        mingu('…이 맛이 아니다.'),
        saemi('난 맛있는데?'),
        mingu('맛은 있다. 근데 그 맛이 아니야.'),
        narrate('주머니에서 낮에 받은 레몬 사탕 껍질이 바스락거렸다.'),
      ],
    },
  ],
  [
    {
      backdrop: 'warm-night',
      actors: AFTER_WORK,
      cake: null,
      music: LEMON_CAKE,
      lines: [
        saemi('짠. 병실에서 먹은 그 케이크 상자야. 예뻐서 안 버리고 뒀지.', 'laugh'),
        narrate('낡은 상자 뚜껑에 작은 종이 하나 그려져 있었다.'),
        mingu('가게 이름은 없네.'),
        saemi('…응. 종 그림뿐이야. 잘 봐 봐. 어디서 본 것 같지 않아?'),
        mingu('종….'),
        narrate('그러고 보니 오늘 아침 골목 어딘가에서 본 것도 같았다.'),
      ],
    },
  ],
];

/** 저녁 이야기가 끝나고 내일을 알리는 한 줄. 1일차부터 차례로 */
export const TOMORROW_LINES: readonly string[] = [
  '내일은 골목에 짐이 무거워 보이는 할머니가 있을 것 같다.',
  '내일은 누가 민구를 알아볼지도 모른다.',
  '내일은 골목 끝까지 걸어가 종 그림을 찾아보자.',
];
