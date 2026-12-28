import type { Ingredient } from '../recipes';
import type { RegularId } from './rooms';
import { auntie, deokbae, mingu, narrate, youth, type AlleyLine } from './script';
import type { ShopGuestId } from './shopGuests';

// 이웃이 알려 주는 그날의 소문. 안 들어도 그날 그대로 벌어지고, 들으면 미리 준비할 수 있다

export const RUMOR_IDS = [
  'truck-uncle',
  'choco-cream',
  'one-by-one',
  'choco-sheet',
  'twice-today',
] as const;
export type RumorId = (typeof RUMOR_IDS)[number];

export type RumorNews =
  /** 이 재료를 유난히 많이 찾는다. 들으면 재료 버튼에 "인기"라고 붙는다 */
  | { readonly kind: 'popular'; readonly ingredient: Ingredient }
  /** 상구파가 언제 오는지 */
  | { readonly kind: 'gang' }
  /** 아는 사람이 케이크를 사러 온다 */
  | { readonly kind: 'guest'; readonly guest: ShopGuestId };

type Teller =
  /** 그날 메인 이야기에서 벌어진 일이라 그 뒤에야 들을 수 있다 */
  | { readonly isAfterMain: true; readonly from: 'youth' | 'deokbae' }
  /** 아침부터 들을 수 있다. 그날 첫인사가 먼저라서, 찻집에서 나누는 수다에 이어서 말한다 */
  | { readonly isAfterMain: false; readonly from: RegularId };

export type Rumor = Teller & {
  readonly day: number;
  readonly news: RumorNews;
  /** 때와 재료는 여기에도 글자로 적혀 있다. 장사를 바꾸면 둘 다 고친다 (tests/data/alley/rumors.test.ts) */
  readonly lines: readonly AlleyLine[];
  /** 듣고 나서 위에 잠깐 뜨는 말 */
  readonly toast: string;
  /** "오늘의 준비" 옆 쪽지에 그림과 함께 적는 두 줄 */
  readonly note: readonly [string, string];
  /** 문을 열기 전에 새미가 받아치는 말 */
  readonly reply: string;
};

export const RUMORS: Readonly<Record<RumorId, Rumor>> = {
  'truck-uncle': {
    day: 1,
    from: 'auntie',
    isAfterMain: false,
    news: { kind: 'guest', guest: 'deokbae' },
    lines: [
      auntie('참, 과일 트럭 덕배 씨도 이따 케이크 사러 간대요!'),
      mingu('…아까는 저를 보고 놀라셨는데요.'),
      auntie('그래서 연습까지 하던데? "하얀 케이크 하나요." 트럭 뒤에서 열 번은 했어요!'),
      mingu('…저도 연습해 두겠습니다.'),
      auntie('어머, 사장님은 뭘요?'),
      mingu('"어서 오십시오."'),
    ],
    toast: '이따 덕배가 케이크를 사러 와요',
    note: ['덕배가', '사러 온다'],
    reply: '덕배 아저씨도 오신다고? 하얀 케이크로 깜짝 놀래 드리자! …아, 또 놀라시려나.',
  },
  'choco-cream': {
    day: 2,
    from: 'auntie',
    isAfterMain: false,
    news: { kind: 'popular', ingredient: { kind: 'cream', id: 'choco' } },
    lines: [
      auntie('참, 오늘은 다들 초코크림이래요! 골목 단톡방에 벌써 올라왔어요.'),
      mingu('…단톡방이요?'),
      auntie('마흔두 명이나 있어요. 사장님만 빼고!'),
      mingu('…….'),
      auntie('다들 무서워서 말을 못 했지 뭐예요. 내가 넣어 줄까?'),
      mingu('…괜찮습니다.'),
    ],
    toast: '오늘 인기: 초코크림',
    note: ['초코크림', '인기!'],
    reply: '초코크림이 소문났다고? 그 통에 "인기"라고 써 붙여 놨어. 가득 채워 둘게!',
  },
  'one-by-one': {
    day: 2,
    from: 'deokbae',
    isAfterMain: true,
    news: { kind: 'gang' },
    lines: [
      deokbae(
        '아 참, 사장님! 그 녀석들, 골목을 한 바퀴 빙 돌아서 하필 내 트럭 뒤에 숨더라고요!',
        'stirred',
      ),
      mingu('…괜찮으셨습니까.'),
      deokbae('숨도 못 쉬고 있었죠. 근데 작전을 짜는데 목소리가 커서 다 들었어요.'),
      deokbae('덩치 큰 녀석이 먼저 가서 겁을 주고, 모자 쓴 애는 한참 뒤에 간대요.'),
      mingu('…따로 옵니까.'),
      deokbae('같이 앉으면 꼬르륵 소리가 두 배라 겁을 못 준대요. 어제 점심부터 굶었대요.'),
      mingu('…작전이 아니라 사정이네요.'),
    ],
    toast: '상구파가 언제 오는지 알았어요',
    note: ['처음에 하나', '한참 뒤 하나'],
    reply: '상구파 덩치가 먼저고, 모자는 한참 뒤라고? 좋아, 째려볼 준비!',
  },
  'choco-sheet': {
    day: 3,
    from: 'auntie',
    isAfterMain: false,
    news: { kind: 'popular', ingredient: { kind: 'sheet', id: 'choco' } },
    lines: [
      auntie('참, 골목 단톡방에 사장님도 넣었어요! 얼른 인사 한마디 해요.'),
      narrate('민구는 한참 만에 딱 한 글자를 보냈다. "네."'),
      auntie('어머, 벌써 하트가 열두 개야! 다들 어제 하얀 떡을 먹어서 오늘은 까만 빵이 당긴대요.'),
      mingu('…초코 시트.'),
      auntie('쉿, 이제 마흔세 명만 아는 비밀이에요!'),
    ],
    toast: '오늘 인기: 초코 시트',
    note: ['초코 시트', '인기!'],
    reply: '오늘은 초코 시트가 인기래! 근데 너, 단톡방에 "네." 한 글자가 뭐야!',
  },
  'twice-today': {
    day: 3,
    from: 'youth',
    isAfterMain: true,
    news: { kind: 'gang' },
    lines: [
      youth('저, 이마 잡은 사람들이 뒷길로 돌아와서 회의를 하더라고요. 무서워서 다 적어 놨어요.'),
      mingu('…무슨 회의입니까.'),
      youth('덩치랑 모자가 오늘은 거의 같이 간대요. 문 열고 얼마 안 돼서요.'),
      youth('그리고 덩치는 한참 뒤에 한 번 더 간대요.'),
      mingu('…왜 두 번입니까.'),
      youth('두목도 그걸 묻던데요. "냄새가 좋아서"라고….'),
      mingu('…접시를 넉넉히 꺼내야겠네요.'),
    ],
    toast: '상구파가 언제 오는지 알았어요',
    note: ['처음에 둘', '한참 뒤 하나'],
    reply: '상구파가 처음에 둘, 한참 뒤에 덩치만 또 온다고? …우리 단골 아니야?',
  },
};
