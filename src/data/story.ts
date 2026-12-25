import type { Song } from '../audio/notation';
import { FOLK_NAMES, type FolkId, type FolkMood } from './alley/cast';
import { LAST_DAY } from './days';
import { LEMON_CAKE } from './music/lemonCake';
import { LONELY } from './music/lonely';
import { MENU } from './music/menu';
import { REUNION } from './music/reunion';
import type {
  DaonMood,
  DaonOutfit,
  DaonPose,
  MinguMood,
  MinguOutfit,
  MinguPose,
  SaemiMood,
  SaemiPose,
} from './people';
import type { SfxId } from './sfx';

// 이야기 대본. 엔딩 반전 때문에 대사를 고칠 때 지킬 것 (PLAN.md 1장 엔딩 연출):
// 5·10일차와 엔딩 앞부분은 다온이 잘못된 것처럼 들려도 되지만, 거짓말이면 안 된다.
// 다온은 다 나아서 퇴원했고, 새미는 깜짝 방문을 비밀로 해 달라는 부탁을 받았다.

/** 이야기가 일어나는 순서대로 적는다 */
export const STORY_IDS = ['intro', 'day-5', 'day-10', 'ending'] as const;
export type StoryId = (typeof STORY_IDS)[number];

type PersonId = 'mingu' | 'saemi' | 'daon';
/** 골목 사람은 2판의 저녁 이야기에만 나온다. stranger는 아직 누구인지 보여 주지 않을 때 쓴다 */
export type SpeakerId = PersonId | FolkId | 'stranger';

export const SPEAKER_NAMES: Readonly<Record<SpeakerId, string>> = {
  mingu: '민구',
  saemi: '새미',
  daon: '다온',
  ...FOLK_NAMES,
  stranger: '???',
};

/** 이름마다 배경 그림이 하나씩 있다 (art/sprites/stage). night-street는 shop-front의 밤이고, 뒤의 넷은 같은 가게 안이다. shop-evening은 산 만큼만 창가 자리를 꾸민 2판의 저녁이다 */
export const BACKDROP_IDS = [
  'arena',
  'ward',
  'shop-front',
  'night-street',
  'shop',
  'rainy-night',
  'warm-night',
  'shop-evening',
] as const;
export type BackdropId = (typeof BACKDROP_IDS)[number];

export interface Outfits {
  readonly mingu: MinguOutfit;
  readonly daon: DaonOutfit;
}

/** 장소마다 입는 옷. 새미는 늘 같은 옷이고, 다온은 병실과 엔딩에만 나와서 나머지 장소의 옷은 쓰이지 않는다 */
export const BACKDROP_OUTFITS: Readonly<Record<BackdropId, Outfits>> = {
  arena: { mingu: 'fighter', daon: 'patient' },
  ward: { mingu: 'patient', daon: 'patient' },
  'shop-front': { mingu: 'apron', daon: 'dress' },
  'night-street': { mingu: 'apron', daon: 'dress' },
  shop: { mingu: 'apron', daon: 'dress' },
  'rainy-night': { mingu: 'apron', daon: 'dress' },
  'warm-night': { mingu: 'apron', daon: 'dress' },
  'shop-evening': { mingu: 'apron', daon: 'dress' },
};

/** 누가 어떤 표정으로 말하는지. 해설(null)과 아직 정체를 숨긴 사람은 얼굴을 보여 주지 않으니 표정이 없다 */
export type Voice =
  | { readonly speaker: null | 'stranger' }
  | { readonly speaker: 'mingu'; readonly mood: MinguMood }
  | { readonly speaker: 'saemi'; readonly mood: SaemiMood }
  | { readonly speaker: 'daon'; readonly mood: DaonMood }
  | { readonly speaker: FolkId; readonly mood: FolkMood };

export type StoryLine = Voice & {
  /** {shop}은 플레이어가 지은 가게 이름으로 바뀐다. 받침이 있을지 모르니 뒤에 은/는, 이/가를 붙이지 않는다 */
  readonly text: string;
  /** 글자 소리 대신, 이 줄이 뜨는 순간 한 번 나는 소리 */
  readonly sound?: SfxId;
};

/** 사람이 있을 자리. 어디인지는 scenes/story/stageLayout.ts가 정한다 */
export type SpotId =
  | 'center'
  | 'left'
  | 'right'
  | 'left-bed'
  | 'right-bed'
  | 'bedside'
  | 'window-seat'
  | 'opposite-seat'
  | 'beside-table'
  | 'door'
  // 창가 자리의 왼쪽과 오른쪽
  | 'window-left'
  | 'window-right'
  // 셋이 문 앞에 나란히 서고, 민구가 탁자 옆에서 맞이할 때
  | 'greeting'
  | 'entry-front'
  | 'entry-middle'
  | 'entry-back';

/** 누가 어떤 자세로 어디에 있는지 */
export type Actor =
  | { readonly person: 'mingu'; readonly pose: MinguPose; readonly spot: SpotId }
  | { readonly person: 'saemi'; readonly pose: SaemiPose; readonly spot: SpotId }
  | { readonly person: 'daon'; readonly pose: DaonPose; readonly spot: SpotId }
  | { readonly person: FolkId; readonly pose: 'stand'; readonly spot: SpotId };

/** 레몬 파운드 케이크. loaf는 통째로, slice는 접시에 담은 한 조각, bitten은 그 조각을 한 입 먹은 것 */
export const LEMON_CAKES = ['loaf', 'slice', 'bitten'] as const;
export type LemonCake = (typeof LEMON_CAKES)[number];

/** 화면 색을 빼는 빠르기. slow는 제 색에서 서서히 회색이 되고, instant는 남은 색이 그 순간 다 빠진다 */
export type DrainPace = 'slow' | 'instant';

/** 그림과 음악과 화면 색이 그대로인 한 장면. 자세나 자리나 케이크나 곡이나 색이 바뀌면 장면을 나눈다 */
export interface StoryCut {
  readonly backdrop: BackdropId;
  readonly actors: readonly Actor[];
  /** 탁자에 놓인 케이크. 없으면 null */
  readonly cake: LemonCake | null;
  /** 2판의 1일차 저녁에 "예약" 종이를 세운 뒤의 장면인지. 다음 날부터는 적지 않아도 늘 서 있다 (core/alley/eveningShop.ts) */
  readonly hasCard?: boolean;
  /** 흐르는 곡. 앞 장면과 같은 곡이면 끊기지 않고 이어지고, null이면 뚝 끊겨 조용해진다 */
  readonly music: Song | null;
  /** 없으면 제 색 그대로다. 앞 장면에서 뺐던 색도 한 번에 돌아온다 */
  readonly drain?: DrainPace;
  readonly lines: readonly StoryLine[];
}

export interface Story {
  readonly title: string;
  /** 이 날 목표를 채우면 열린다. null이면 처음부터 열려 있다 */
  readonly afterDay: number | null;
  readonly cuts: readonly StoryCut[];
}

export const narrate = (text: string): StoryLine => ({ speaker: null, text });
export const ring = (text: string): StoryLine => ({ speaker: null, text, sound: 'doorbell' });
const stranger = (text: string): StoryLine => ({ speaker: 'stranger', text });
export const mingu = (text: string, mood: MinguMood = 'calm'): StoryLine => ({
  speaker: 'mingu',
  mood,
  text,
});
export const saemi = (text: string, mood: SaemiMood = 'calm'): StoryLine => ({
  speaker: 'saemi',
  mood,
  text,
});
const daon = (text: string, mood: DaonMood = 'calm'): StoryLine => ({
  speaker: 'daon',
  mood,
  text,
});
const folk =
  (speaker: FolkId) =>
  (text: string, mood: FolkMood = 'calm'): StoryLine => ({ speaker, mood, text });
export const deokbae = folk('deokbae');
export const teaGrandpa = folk('tea-grandpa');
export const sanggu = folk('sanggu');
export const duchil = folk('duchil');
export const chan = folk('chan');
export const hangyeol = folk('hangyeol');

const DAON_IN_BED: Actor = { person: 'daon', pose: 'patient', spot: 'right-bed' };
const WARD_VISIT: readonly Actor[] = [
  { person: 'saemi', pose: 'stand', spot: 'bedside' },
  { person: 'mingu', pose: 'patient', spot: 'left-bed' },
  DAON_IN_BED,
];
const SHOP_TALK: readonly Actor[] = [
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'saemi', pose: 'stand', spot: 'door' },
];
const MINGU_ALONE: readonly Actor[] = [{ person: 'mingu', pose: 'sad', spot: 'opposite-seat' }];
const EATING: readonly Actor[] = [
  { person: 'daon', pose: 'dress', spot: 'window-seat' },
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
];

const INTRO: Story = {
  title: '레몬 파운드 케이크',
  afterDay: null,
  cuts: [
    {
      backdrop: 'arena',
      actors: [{ person: 'mingu', pose: 'fighter', spot: 'center' }],
      cake: null,
      // 한 방을 앞둔 고요함. 첫 곡은 병실에서 쓸쓸하게 시작한다
      music: null,
      lines: [
        narrate('챔피언 결정전, 마지막 라운드.'),
        narrate('관중석이 민구의 이름으로 들썩였다.'),
        mingu('…한 방이면 끝난다.'),
        narrate('그때, 무릎에서 뚝 소리가 났다.'),
      ],
    },
    {
      backdrop: 'ward',
      actors: [{ person: 'mingu', pose: 'lying', spot: 'left-bed' }, DAON_IN_BED],
      cake: null,
      music: LONELY,
      lines: [
        narrate('의사는 민구가 다시는 링에 오를 수 없다고 했다.'),
        narrate('민구는 며칠째 천장만 보고 누워 있었다.'),
        daon('아저씨, 또 천장 봐? 거기 뭐 있어?'),
        mingu('…아무것도 없다.'),
        narrate('옆 침대의 다온은 이 병실에서 가장 오래 지낸 아이였다.'),
      ],
    },
    {
      backdrop: 'ward',
      actors: WARD_VISIT,
      cake: 'loaf',
      music: LONELY,
      lines: [
        narrate('그날 오후, 소꿉친구 새미가 병문안을 왔다.'),
        saemi('민구야, 나 왔어! …얼굴이 그게 뭐야.', 'worried'),
        mingu('왔냐.'),
        saemi('자, 레몬 파운드 케이크. 이거 줄 서서 사 온 거다?', 'laugh'),
        mingu('단 거 안 먹는다.'),
        saemi('한 입만 먹어 봐. 옆자리 친구도 같이 먹을래?'),
        daon('응! 먹을래!', 'laugh'),
      ],
    },
    {
      backdrop: 'ward',
      actors: WARD_VISIT,
      cake: 'loaf',
      music: LEMON_CAKE,
      lines: [
        narrate('새콤하고, 달고, 폭신했다.'),
        mingu('…….', 'sad'),
        saemi('어? 너 울어?', 'worried'),
        mingu('…레몬이 셔서 그래.', 'sad'),
        daon('진짜 맛있다…. 있잖아, 아저씨.', 'laugh'),
        daon('언젠가 공주님처럼 예쁜 곳에서 케이크를 먹고 싶어.'),
        mingu('공주님처럼 예쁜 곳….'),
      ],
    },
    {
      backdrop: 'ward',
      actors: WARD_VISIT,
      cake: null,
      music: LEMON_CAKE,
      lines: [
        narrate('다음 날, 민구는 오랜만에 천장이 아닌 곳을 보고 있었다.'),
        mingu('새미야. 나 케이크 가게 할 거다.'),
        saemi('뭐? 네가? …케이크를?', 'worried'),
        mingu('다온아. 다 지으면 너를 제일 먼저 부를게. 약속이다.'),
        daon('진짜? 약속!', 'laugh'),
      ],
    },
    {
      backdrop: 'shop-front',
      actors: [
        { person: 'mingu', pose: 'stand', spot: 'left' },
        { person: 'saemi', pose: 'laugh', spot: 'right' },
      ],
      cake: null,
      music: LEMON_CAKE,
      lines: [
        narrate('그리고 몇 달 뒤, 먼저 퇴원한 민구가 가게 문을 열었다.'),
        saemi('분홍 벽에, 프릴에, 왕관까지…. 너랑 진짜 안 어울린다.', 'laugh'),
        mingu('나한테 어울리라고 만든 거 아니다.'),
        saemi('알아. 그래서 나도 도와주러 왔잖아.'),
        mingu('다온이가 병원에서 나오면 바로 부를 거다. 그때까지 제대로 배워 둬야지.'),
        saemi('좋아, 그럼 시트 굽는 것부터! 오늘 첫 손님 온다!', 'laugh'),
      ],
    },
  ],
};

const AFTER_DAY_5: Story = {
  title: '앞치마',
  afterDay: 5,
  cuts: [
    {
      backdrop: 'shop',
      actors: [
        { person: 'mingu', pose: 'stand', spot: 'beside-table' },
        { person: 'saemi', pose: 'laugh', spot: 'door' },
      ],
      cake: null,
      music: MENU,
      lines: [
        saemi('{shop} 연 지도 벌써 닷새째네. 이제 앞치마가 좀 어울린다?', 'laugh'),
        mingu('놀리지 마라. …그보다 병원에는 다녀왔냐. 다온이는 어때.'),
      ],
    },
    {
      backdrop: 'shop',
      actors: SHOP_TALK,
      cake: null,
      music: MENU,
      lines: [
        saemi('아, 다온이? 음….', 'worried'),
        saemi('그보다 오븐부터 닦자! 내일은 손님이 더 많을 거야.'),
        mingu('…….'),
      ],
    },
  ],
};

const AFTER_DAY_10: Story = {
  title: '병문안',
  afterDay: 10,
  cuts: [
    {
      backdrop: 'shop',
      actors: SHOP_TALK,
      cake: 'loaf',
      music: MENU,
      lines: [mingu('내일은 일찍 닫고 병원에 가 보려고. 다온이 줄 케이크도 구웠다.')],
    },
    {
      backdrop: 'shop',
      actors: SHOP_TALK,
      cake: 'loaf',
      music: LONELY,
      lines: [
        saemi('…안 가도 돼, 민구야.', 'worried'),
        saemi('다온이… 이제 그 병실에 없어.', 'worried'),
        mingu('…….'),
        saemi('미안. 더는 말 못 하겠어.', 'worried'),
      ],
    },
  ],
};

const ENDING: Story = {
  title: '약속',
  afterDay: LAST_DAY,
  cuts: [
    {
      backdrop: 'rainy-night',
      actors: MINGU_ALONE,
      cake: 'slice',
      music: LONELY,
      drain: 'slow',
      lines: [
        narrate('영업이 끝난 밤. 창밖에는 비가 내렸다.'),
        narrate('민구는 창가 빈자리에 레몬 파운드 케이크 한 조각을 내려놓았다.'),
        mingu('제일 먼저 부르겠다고 약속했잖아.'),
        mingu('공주님처럼 예쁜 곳…. 다 만들었는데.', 'sad'),
        mingu('…보여 주고 싶었다.', 'sad'),
      ],
    },
    {
      backdrop: 'rainy-night',
      actors: MINGU_ALONE,
      cake: 'slice',
      music: null,
      // 대사를 빨리 넘겨서 색이 덜 빠졌어도, 다온의 목소리는 회색 화면에서 들려야 반전이 산다
      drain: 'instant',
      lines: [ring('딸랑.'), stranger('아저씨, 그거 내 케이크야?')],
    },
    {
      backdrop: 'warm-night',
      actors: [
        { person: 'daon', pose: 'dress', spot: 'door' },
        { person: 'mingu', pose: 'surprised', spot: 'opposite-seat' },
      ],
      cake: 'slice',
      music: REUNION,
      lines: [
        narrate('환자복이 아니었다. 노란 원피스를 입은 다온이 문 앞에 서 있었다.'),
        mingu('다, 다온…? 너, 병실에 없다고….', 'surprised'),
        daon('응! 다 나아서 퇴원했어!', 'laugh'),
      ],
    },
    {
      backdrop: 'warm-night',
      actors: [
        { person: 'daon', pose: 'dress', spot: 'beside-table' },
        { person: 'mingu', pose: 'fallen', spot: 'opposite-seat' },
      ],
      cake: 'slice',
      music: REUNION,
      lines: [
        narrate('쿵. 민구가 의자째로 넘어갔다.'),
        daon('아저씨 울어? 레몬이 셔서 그래?'),
        mingu('…그래. 아주 셔서 그렇다.', 'sad'),
      ],
    },
    {
      backdrop: 'warm-night',
      actors: EATING,
      cake: 'slice',
      music: REUNION,
      lines: [
        narrate('다온은 창가 자리에 앉아 두 손으로 접시를 끌어당겼다.'),
        daon('{shop}…. 이름도 진짜 예쁘다. 공주님이 된 것 같아!', 'laugh'),
        daon('잘 먹겠습니다!', 'laugh'),
      ],
    },
    {
      backdrop: 'warm-night',
      actors: EATING,
      cake: 'bitten',
      music: REUNION,
      lines: [
        narrate('한 입 먹은 다온의 볼이 동그래졌다.'),
        daon('그때보다 더 맛있어!', 'laugh'),
        mingu('…많이 먹어라. 너는 평생 공짜다.'),
      ],
    },
    {
      backdrop: 'warm-night',
      actors: [...EATING, { person: 'saemi', pose: 'laugh', spot: 'door' }],
      cake: 'bitten',
      music: REUNION,
      lines: [
        saemi('민구야, 놀랐지?', 'laugh'),
        mingu('새미 너…. 알고 있었냐.', 'surprised'),
        saemi('거짓말은 안 했다? 그 병실에 없다고만 했지. 다온이가 꼭 비밀로 해 달랬거든.'),
        narrate('어느새 비가 그쳐 있었다.'),
        saemi('서프라이즈 성공!', 'laugh'),
      ],
    },
  ],
};

export const STORIES: Readonly<Record<StoryId, Story>> = {
  intro: INTRO,
  'day-5': AFTER_DAY_5,
  'day-10': AFTER_DAY_10,
  ending: ENDING,
};
