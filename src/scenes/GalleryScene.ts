import Phaser from 'phaser';
import { SCREEN_SIZES } from '../config';
import type { Order } from '../core/order';
import { ABILITY_IDS, ABILITY_NAMES } from '../data/abilities';
import { TEA_SHADE_ENDS } from '../data/alley/brewing';
import {
  ALLEY_MARKS,
  ALLEY_PERSON_IDS,
  ALLEY_POSES,
  BORI_POSES,
  FIGHTER_POSES,
  FOE_POSES,
  FOLK_MOODS,
  FOLK_NAMES,
  GANG_IDS,
  INTRUDER_IDS,
  NEIGHBOR_IDS,
  REPAIR_STATES,
  WALK_FRAMES,
  type AlleyPersonId,
  type FighterPose,
  type FoePose,
  type FolkId,
  type FolkMood,
} from '../data/alley/cast';
import {
  CUTS,
  DIRECTIONS,
  LEMON_SHADES,
  WHISK,
  ZEST,
  type Cut,
  type Direction,
  type LemonShade,
} from '../data/alley/prep';
import { ROOM_IDS, type RoomId } from '../data/alley/rooms';
import { COMBO_WORD_IDS, PLAIN_WORD_IDS, type PlainWordId } from '../data/bigWords';
import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../data/customers';
import { GLASS_STEPS } from '../data/glass';
import {
  DAON_MOODS,
  DAON_OUTFITS,
  DAON_POSES,
  MINGU_MOODS,
  MINGU_OUTFITS,
  MINGU_POSES,
  SAEMI_MOODS,
  SAEMI_POSES,
  type DaonMood,
  type DaonOutfit,
  type DaonPose,
  type MinguMood,
  type MinguOutfit,
  type MinguPose,
  type SaemiMood,
  type SaemiPose,
} from '../data/people';
import { RAIN_FRAMES } from '../data/rain';
import {
  ANYTHING,
  CREAM_IDS,
  CREAM_NAMES,
  SHEET_IDS,
  SHEET_NAMES,
  TOPPING_IDS,
  TOPPING_NAMES,
} from '../data/recipes';
import { BACKDROP_IDS, type BackdropId } from '../data/story';
import { addPixelText } from '../ui/PixelText';
import { addPressAnywhere } from '../ui/pressAnywhere';
import { SPRITE_KEYS } from '../ui/sprites';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';

// 그림 모아보기: 주소에 ?scene=gallery 를 붙이면 열린다. 화면을 누르면 다음 장으로 넘어간다.
// 개발용 화면이라 늘 가로 배치로만 뜬다 (main.ts).
const SCREEN = SCREEN_SIZES.wide;
const TITLE_Y = 8;
const HELP_BOTTOM_MARGIN = 20;
/** 그림 아래와 이름 사이 간격 */
const LABEL_GAP = 4;
const ITEM_GAP = 28;

interface GalleryItem {
  readonly label: string;
  /** 아래부터 차례로 겹쳐 그릴 그림 */
  readonly layers: readonly string[];
  /** 세로 화면용 긴 그림. 이 화면에 다 들어가게 눕혀서 보여 준다 */
  readonly isTurned?: boolean;
}

interface GalleryRow {
  /** 그림 아래쪽 높이 */
  readonly bottom: number;
  readonly scale: number;
  readonly items: readonly GalleryItem[];
}

interface GalleryPage {
  readonly title: string;
  readonly rows: readonly GalleryRow[];
}

const single = (label: string, key: string): GalleryItem => ({ label, layers: [key] });

const cakeItem = (label: string, { sheet, cream, topping }: Order): GalleryItem => ({
  label,
  layers: [
    SPRITE_KEYS.cakeSheet(sheet),
    ...(cream === null ? [] : [SPRITE_KEYS.cakeCream(cream)]),
    ...(topping === null ? [] : [SPRITE_KEYS.cakeTopping(topping)]),
  ],
});

const FULL_CAKES: readonly GalleryItem[] = SHEET_IDS.map((sheet, i) => {
  const cream = CREAM_IDS[i] ?? 'fresh';
  const topping = TOPPING_IDS[i] ?? 'strawberry';
  const label = `${SHEET_NAMES[sheet]}·${CREAM_NAMES[cream]}·${TOPPING_NAMES[topping]}`;
  return cakeItem(label, { sheet, cream, topping });
});

/** 털털한 손님이 정할 수 있는 층마다 하나씩 */
const EASYGOING_ORDERS: readonly GalleryItem[] = [
  cakeItem('시트만 정함', { sheet: 'choco', cream: ANYTHING, topping: ANYTHING }),
  cakeItem('크림만 정함', { sheet: ANYTHING, cream: 'strawberry', topping: ANYTHING }),
  cakeItem('토핑만 정함', { sheet: ANYTHING, cream: ANYTHING, topping: 'cherry' }),
];

const LOOK_LABELS: Readonly<Record<CustomerLook, string>> = {
  bob: '단발',
  short: '짧은 머리',
  student: '학생',
  granny: '할머니',
  curly: '곱슬머리',
  messy: '더벅머리',
  bun: '올림머리',
  grandpa: '할아버지',
  relaxed: '털털한 손님',
  hurried: '급한 손님',
  noble: 'VIP',
  sanggu: FOLK_NAMES.sanggu,
  duchil: FOLK_NAMES.duchil,
  chan: FOLK_NAMES.chan,
};

const MOOD_TITLES: Readonly<Record<CustomerMood, string>> = {
  calm: '손님',
  upset: '화난 손님',
};
const CUSTOMERS_PER_ROW = 5;
const CUSTOMER_ROW_BOTTOMS = [110, 200, 290] as const;

function customerPage(mood: CustomerMood): GalleryPage {
  const items = CUSTOMER_LOOKS.map((look) =>
    single(LOOK_LABELS[look], SPRITE_KEYS.customer(look, mood)),
  );
  return {
    title: MOOD_TITLES[mood],
    rows: CUSTOMER_ROW_BOTTOMS.map((bottom, row) => {
      const start = row * CUSTOMERS_PER_ROW;
      return { bottom, scale: 2, items: items.slice(start, start + CUSTOMERS_PER_ROW) };
    }),
  };
}

const MINGU_POSE_LABELS: Readonly<Record<MinguPose, string>> = {
  stand: '서 있기',
  'stir-1': '젓기 1',
  'stir-2': '젓기 2',
  serve: '내주기',
  sulk: '시무룩',
  glare: '째려봄',
  fighter: '선수',
  lying: '누운 환자',
  patient: '환자',
  sad: '슬픔',
  surprised: '놀람',
  fallen: '넘어짐',
};
const SAEMI_POSE_LABELS: Readonly<Record<SaemiPose, string>> = {
  stand: '서 있기',
  explain: '설명',
  laugh: '웃음',
};
const DAON_POSE_LABELS: Readonly<Record<DaonPose, string>> = {
  patient: '환자',
  dress: '원피스',
};
const MINGU_ITEMS: readonly GalleryItem[] = MINGU_POSES.map((pose) =>
  single(MINGU_POSE_LABELS[pose], SPRITE_KEYS.mingu(pose)),
);
/** 여기부터는 이야기 장면에서만 쓰는 자세 (data/people.ts) */
const FIRST_STORY_POSE = MINGU_POSES.indexOf('fighter');
const KITCHEN_POSE_ITEMS = MINGU_ITEMS.slice(0, FIRST_STORY_POSE);
const STORY_POSE_ITEMS = MINGU_ITEMS.slice(FIRST_STORY_POSE);
const POSES_PER_ROW = 3;

const BACKDROP_LABELS: Readonly<Record<BackdropId, string>> = {
  arena: '경기장',
  ward: '병실',
  'shop-front': '가게 앞',
  'night-street': '한밤의 가게 앞',
  shop: '가게 안 (낮)',
  'rainy-night': '가게 안 (비 오는 밤)',
  'warm-night': '가게 안 (따뜻한 밤)',
  'shop-evening': '2판의 가게 안 (저녁)',
};

const PLAIN_WORD_LABELS: Readonly<Record<PlainWordId, string>> = {
  ready: '하루 시작 전',
  open: '문 열 때',
  'rush-hour': '러시아워',
  perfect: '별 셋',
};
const PLAIN_WORD_ITEMS = PLAIN_WORD_IDS.map((id) =>
  single(PLAIN_WORD_LABELS[id], SPRITE_KEYS.bigWord(id)),
);
const COMBO_WORD_ITEMS = COMBO_WORD_IDS.map((id) => single('', SPRITE_KEYS.bigWord(id)));
/** 2배로 키우면 한 줄에 다 들어가지 않는다 */
const PLAIN_WORDS_PER_ROW = 2;
const COMBO_WORDS_PER_ROW = 3;
/** 2배로 키우면 한 줄에 하나밖에 못 들어가서, 한눈에 견줘 보게 원래 크기로 놓는다 */
const COMBO_ROWS = { firstBottom: 120, step: 60 } as const;

const RAIN_ITEMS = RAIN_FRAMES.map((frame) => single(`${frame}`, SPRITE_KEYS.stageRain(frame)));
/** 폭이 화면의 절반이라 한 쪽에 두 장씩 들어간다 */
const RAIN_PER_PAGE = 2;

const LOGO_ITEMS = [
  single('가로 로고', SPRITE_KEYS.titleLogo('wide')),
  single('세로 로고', SPRITE_KEYS.titleLogo('tall')),
];
/** 세로 화면까지 채우는 배경이라 제목과 맨 아래 안내 사이를 다 쓴다. 이름표를 달 자리가 없어서 이름은 제목에 적는다 */
const BACKDROP_BOTTOM = 341;

const MOOD_LABELS: Readonly<Record<MinguMood | SaemiMood | DaonMood, string>> = {
  calm: '평소',
  laugh: '웃음',
  worried: '걱정',
  sad: '울음',
  surprised: '놀람',
  glare: '노려봄',
};
const OUTFIT_LABELS: Readonly<Record<MinguOutfit | DaonOutfit, string>> = {
  fighter: '선수',
  patient: '환자',
  apron: '앞치마',
  dress: '원피스',
};
/** 대화할 때 나오는 큰 그림 세 줄이 원래 크기로 한 장에 들어간다 */
const STANDING_ROWS = { firstBottom: 118, step: 106 } as const;

function standingPage(title: string, rows: readonly (readonly GalleryItem[])[]): GalleryPage {
  return { title, rows: stackRows(rows, STANDING_ROWS) };
}

function splitRows<T>(items: readonly T[], perRow: number): (readonly T[])[] {
  return Array.from({ length: Math.ceil(items.length / perRow) }, (_, i) =>
    items.slice(i * perRow, (i + 1) * perRow),
  );
}

/** 원래 크기 그림을 같은 간격으로 여러 줄 쌓는다 */
function stackRows(
  rows: readonly (readonly GalleryItem[])[],
  { firstBottom, step }: { readonly firstBottom: number; readonly step: number },
): GalleryRow[] {
  return rows.map((items, i) => ({ bottom: firstBottom + i * step, scale: 1, items }));
}

const minguStandings = (outfit: MinguOutfit): readonly GalleryItem[] =>
  MINGU_MOODS.map((mood) =>
    single(
      `${OUTFIT_LABELS[outfit]} ${MOOD_LABELS[mood]}`,
      SPRITE_KEYS.minguStanding(outfit, mood),
    ),
  );
const daonStandings = (outfit: DaonOutfit): readonly GalleryItem[] =>
  DAON_MOODS.map((mood) =>
    single(`${OUTFIT_LABELS[outfit]} ${MOOD_LABELS[mood]}`, SPRITE_KEYS.daonStanding(outfit, mood)),
  );

const ALLEY_PERSON_LABELS: Readonly<Record<AlleyPersonId, string>> = {
  mingu: '민구',
  saemi: '새미',
  ...FOLK_NAMES,
  'tea-grandpa': '찻집 할아버지',
  sundeok: '순덕 할머니',
  yuna: '유나',
  bob: '단발',
  short: '짧은 머리',
  curly: '곱슬머리',
  bun: '올림머리',
};
/** 한 사람의 서 있는 그림과 걷는 그림 세 장을 나란히 놓는다 */
const alleyPersonItems = (id: AlleyPersonId): readonly GalleryItem[] =>
  ALLEY_POSES.map((pose, index) =>
    single(index === 0 ? ALLEY_PERSON_LABELS[id] : `${index}`, SPRITE_KEYS.alleyPerson(id, pose)),
  );
const ALLEY_PEOPLE_PER_ROW = 2;
const ALLEY_ROWS_PER_PAGE = 2;
const ALLEY_PEOPLE_ROWS = { firstBottom: 156, step: 136 } as const;
const REPAIR_LABELS = {
  sign: { broken: '기운 간판', fixed: '고친 간판' },
  pot: { broken: '깨진 화분', fixed: '고친 화분' },
} as const;

const FIGHTER_POSE_LABELS: Readonly<Record<FighterPose, string>> = {
  guard: '버티기',
  duck: '숙이기',
  jump: '뛰기',
  flick: '딱밤',
  hurt: '맞음',
  down: '주저앉음',
};
const FOE_POSE_LABELS: Readonly<Record<FoePose, string>> = {
  'wind-high': '주먹 준비',
  'strike-high': '주먹',
  'wind-low': '발 준비',
  'strike-low': '발',
  dizzy: '빈틈',
  ouch: '아야',
};
const FIGHT_ROWS = { firstBottom: 98, step: 76 } as const;
const FOLK_MOOD_LABELS: Readonly<Record<FolkMood, string>> = { calm: '평소', stirred: '흔들림' };
/** 표정마다 한 줄 */
const folkStandingRows = (ids: readonly FolkId[]) =>
  FOLK_MOODS.map((mood) =>
    ids.map((id) =>
      single(
        `${ALLEY_PERSON_LABELS[id]} ${FOLK_MOOD_LABELS[mood]}`,
        SPRITE_KEYS.folkStanding(id, mood),
      ),
    ),
  );

const ROOM_LABELS: Readonly<Record<RoomId, string>> = {
  shop: '아침의 우리 가게',
  teahouse: '찻집 안',
};
const CUT_LABELS: Readonly<Record<Cut, string>> = { sliced: '예쁘게', crooked: '삐뚤게' };
const BERRY_ROWS = { firstBottom: 100, step: 80 } as const;
const TIP_LABELS: Readonly<Record<Direction, string>> = {
  up: '위로',
  right: '오른쪽으로',
  down: '아래로',
  left: '왼쪽으로',
};
const LEMON_LABELS: Readonly<Record<LemonShade, string>> = {
  yellow: '새 면',
  fading: '덜 갈림',
  ready: '알맞음',
  pith: '하얀 속',
};
const TEA_CUPS_PER_ROW = 4;
const TEA_CUP_ITEMS = TEA_SHADE_ENDS.map((_, shade) =>
  single(`${shade}`, SPRITE_KEYS.teaCup(shade)),
);
const TEA_GLASSES_PER_ROW = 6;
const TEA_GLASS_ITEMS = Array.from({ length: GLASS_STEPS + 1 }, (_, step) =>
  single(`${step}`, SPRITE_KEYS.teaGlass(step)),
);

const ALLEY_PAGES: readonly GalleryPage[] = [
  ...splitRows(
    splitRows(
      ALLEY_PERSON_IDS.flatMap(alleyPersonItems),
      ALLEY_PEOPLE_PER_ROW * ALLEY_POSES.length,
    ),
    ALLEY_ROWS_PER_PAGE,
  ).map((rows) => ({
    title: '골목을 걷는 사람들',
    rows: stackRows(rows, ALLEY_PEOPLE_ROWS),
  })),
  {
    title: '골목 싸움',
    rows: stackRows(
      [
        FIGHTER_POSES.map((pose) =>
          single(FIGHTER_POSE_LABELS[pose], SPRITE_KEYS.minguFight(pose)),
        ),
        ...GANG_IDS.map((id) =>
          FOE_POSES.map((pose) => single(FOE_POSE_LABELS[pose], SPRITE_KEYS.foe(id, pose))),
        ),
      ],
      FIGHT_ROWS,
    ),
  },
  {
    title: '달아나는 양아치',
    rows: stackRows(
      GANG_IDS.map((id) =>
        WALK_FRAMES.map((frame) =>
          single(`${FOLK_NAMES[id]} ${frame}`, SPRITE_KEYS.fleeing(id, frame)),
        ),
      ),
      FIGHT_ROWS,
    ),
  },
  standingPage('이웃 큰 그림', folkStandingRows(NEIGHBOR_IDS)),
  standingPage('양아치와 악당 큰 그림', folkStandingRows(INTRUDER_IDS)),
  {
    title: '골목 동물과 물건',
    rows: [
      {
        bottom: 90,
        scale: 2,
        items: [
          ...BORI_POSES.map((pose, index) =>
            single(index === 0 ? '보리' : `${index}`, SPRITE_KEYS.bori(pose)),
          ),
          single('새끼 고양이', SPRITE_KEYS.kitten),
          single('보따리', SPRITE_KEYS.bundle),
          single('수박 상자', SPRITE_KEYS.watermelonBox),
        ],
      },
      {
        bottom: 230,
        scale: 2,
        items: [
          single('트럭', SPRITE_KEYS.truck),
          ...REPAIR_STATES.map((state) =>
            single(REPAIR_LABELS.sign[state], SPRITE_KEYS.teaSign(state)),
          ),
          ...REPAIR_STATES.map((state) =>
            single(REPAIR_LABELS.pot[state], SPRITE_KEYS.flowerPot(state)),
          ),
        ],
      },
      {
        bottom: 300,
        scale: 2,
        items: [
          ...ALLEY_MARKS.map((mark) => single('', SPRITE_KEYS.alleyMark(mark))),
          single('안 뜬 해', SPRITE_KEYS.sunDown),
          single('뜬 해', SPRITE_KEYS.sunUp),
          ...ABILITY_IDS.map((id) => single(ABILITY_NAMES[id], SPRITE_KEYS.abilityIcon(id))),
          single('웅덩이', SPRITE_KEYS.puddle),
        ],
      },
    ],
  },
  {
    title: '아침 골목',
    rows: [{ bottom: BACKDROP_BOTTOM, scale: 1, items: [single('', SPRITE_KEYS.alleyBackdrop)] }],
  },
  ...ROOM_IDS.map((id) => ({
    title: ROOM_LABELS[id],
    rows: [
      {
        bottom: BACKDROP_BOTTOM,
        scale: 1,
        items: [
          { label: '', layers: [SPRITE_KEYS.roomBackdrop(id), SPRITE_KEYS.roomFurniture(id)] },
        ],
      },
    ],
  })),
  {
    title: '창가 자리',
    rows: [
      {
        bottom: 150,
        scale: 2,
        items: [
          single('낡은 의자', SPRITE_KEYS.seatPart('old-chair')),
          single('낡은 탁자', SPRITE_KEYS.seatPart('old-table')),
          single('예약 종이', SPRITE_KEYS.seatPart('card')),
          single('레이스 탁자', SPRITE_KEYS.seatPart('table')),
        ],
      },
      {
        bottom: 300,
        scale: 2,
        items: [
          single('하트 의자', SPRITE_KEYS.seatPart('chair')),
          single('레이스 커튼', SPRITE_KEYS.seatPart('curtain')),
          single('왕관 등', SPRITE_KEYS.seatPart('lamp')),
        ],
      },
    ],
  },
  {
    title: '차 우리기',
    rows: [
      { bottom: 110, scale: 1, items: TEA_CUP_ITEMS.slice(0, TEA_CUPS_PER_ROW) },
      { bottom: 210, scale: 1, items: TEA_CUP_ITEMS.slice(TEA_CUPS_PER_ROW) },
      { bottom: 290, scale: 2, items: [single('찻물 빛깔', SPRITE_KEYS.teaStrip)] },
    ],
  },
  {
    title: '크림 젓기',
    rows: [
      {
        bottom: 160,
        scale: 1,
        items: Array.from({ length: WHISK.paces.length + 1 }, (_, thickness) =>
          single(`${thickness}`, SPRITE_KEYS.prepBowl(thickness)),
        ),
      },
      {
        bottom: 280,
        scale: 1,
        items: [
          single('거품기', SPRITE_KEYS.prepWhisk),
          single('튄 크림', SPRITE_KEYS.prepSpatter),
        ],
      },
    ],
  },
  {
    title: '레몬 갈기',
    rows: [
      { bottom: 110, scale: 1, items: [single('강판', SPRITE_KEYS.prepGrater)] },
      {
        bottom: 200,
        scale: 1,
        items: LEMON_SHADES.map((shade) =>
          single(LEMON_LABELS[shade], SPRITE_KEYS.prepLemon(shade)),
        ),
      },
      {
        bottom: 280,
        scale: 1,
        items: Array.from({ length: ZEST.faces.length + 1 }, (_, faces) =>
          single(`${faces}`, SPRITE_KEYS.prepZest(faces)),
        ),
      },
    ],
  },
  {
    title: '딸기 썰기',
    rows: stackRows(
      (['whole', ...CUTS] as const).map((form) =>
        DIRECTIONS.map((tip) =>
          single(
            form === 'whole' ? TIP_LABELS[tip] : CUT_LABELS[form],
            SPRITE_KEYS.prepBerry(tip, form),
          ),
        ),
      ),
      BERRY_ROWS,
    ),
  },
  { title: '도마', rows: [{ bottom: 200, scale: 1, items: [single('', SPRITE_KEYS.prepBoard)] }] },
  {
    title: '가게 냉차',
    rows: [
      {
        bottom: 120,
        scale: 2,
        items: [
          single('통', SPRITE_KEYS.teaFlask),
          single('주문', SPRITE_KEYS.icedTea),
          single('넘친 잔', SPRITE_KEYS.teaGlass('spilled')),
        ],
      },
      { bottom: 210, scale: 2, items: TEA_GLASS_ITEMS.slice(0, TEA_GLASSES_PER_ROW) },
      { bottom: 300, scale: 2, items: TEA_GLASS_ITEMS.slice(TEA_GLASSES_PER_ROW) },
    ],
  },
];

const PAGES: readonly GalleryPage[] = [
  {
    title: '케이크',
    rows: [
      {
        bottom: 96,
        scale: 2,
        items: [
          ...SHEET_IDS.map((id) => single(SHEET_NAMES[id], SPRITE_KEYS.cakeSheet(id))),
          single('탄 시트', SPRITE_KEYS.burntSheet),
        ],
      },
      {
        bottom: 176,
        scale: 2,
        items: [
          ...CREAM_IDS.map((id) => single(CREAM_NAMES[id], SPRITE_KEYS.cakeCream(id))),
          ...TOPPING_IDS.map((id) => single(TOPPING_NAMES[id], SPRITE_KEYS.cakeTopping(id))),
        ],
      },
      { bottom: 280, scale: 4, items: FULL_CAKES },
    ],
  },
  {
    title: '재료 버튼',
    rows: [
      {
        bottom: 116,
        scale: 3,
        items: SHEET_IDS.map((id) => single(SHEET_NAMES[id], SPRITE_KEYS.sheetIcon(id))),
      },
      {
        bottom: 212,
        scale: 3,
        items: CREAM_IDS.map((id) => single(CREAM_NAMES[id], SPRITE_KEYS.creamIcon(id))),
      },
      {
        bottom: 308,
        scale: 3,
        items: TOPPING_IDS.map((id) => single(TOPPING_NAMES[id], SPRITE_KEYS.toppingIcon(id))),
      },
    ],
  },
  {
    title: '주방',
    rows: [
      {
        bottom: 212,
        scale: 2,
        items: [
          single('빈 오븐', SPRITE_KEYS.ovenOff),
          single('굽는 오븐', SPRITE_KEYS.ovenOn),
          single('타기 직전', SPRITE_KEYS.ovenWarning),
        ],
      },
      {
        bottom: 308,
        scale: 2,
        items: [single('접시', SPRITE_KEYS.cakeStand), single('쓰레기통', SPRITE_KEYS.trash)],
      },
    ],
  },
  ...CUSTOMER_MOODS.map((mood) => customerPage(mood)),
  {
    title: '주문',
    rows: [
      {
        bottom: 118,
        scale: 2,
        items: [
          single('말풍선', SPRITE_KEYS.orderBubble),
          single('단체 말풍선', SPRITE_KEYS.orderBubbleWide),
          single('먹튀 말풍선', SPRITE_KEYS.alertBubble),
        ],
      },
      { bottom: 206, scale: 2, items: EASYGOING_ORDERS },
      {
        bottom: 300,
        scale: 4,
        items: [
          single('하트', SPRITE_KEYS.heartFull),
          single('빈 하트', SPRITE_KEYS.heartEmpty),
          single('왼 조각', SPRITE_KEYS.heartPiece('left')),
          single('오른 조각', SPRITE_KEYS.heartPiece('right')),
          single('무서운 손님', SPRITE_KEYS.temperMark),
          single('기세', SPRITE_KEYS.temperFull),
          single('꺾인 기세', SPRITE_KEYS.temperEmpty),
        ],
      },
    ],
  },
  {
    title: '가게',
    rows: [
      { bottom: 164, scale: 1, items: [single('벽', SPRITE_KEYS.shopWall('wide'))] },
      {
        bottom: 288,
        scale: 3,
        items: [
          single('하트 화분', SPRITE_KEYS.decoration('heart-pot')),
          single('샹들리에', SPRITE_KEYS.decoration('chandelier')),
          single('간판 끝', SPRITE_KEYS.shopSignEnd),
          single('간판 가운데', SPRITE_KEYS.shopSignMiddle),
        ],
      },
    ],
  },
  {
    title: '가게 주방',
    rows: [
      {
        bottom: 280,
        scale: 1,
        items: [single('카운터·작업대·바닥', SPRITE_KEYS.shopKitchen('wide'))],
      },
    ],
  },
  {
    title: '세로 가게',
    rows: [{ bottom: 280, scale: 1, items: [single('벽', SPRITE_KEYS.shopWall('tall'))] }],
  },
  {
    title: '세로 가게 주방',
    rows: [
      {
        bottom: SCREEN.height,
        scale: 1,
        items: [{ ...single('', SPRITE_KEYS.shopKitchen('tall')), isTurned: true }],
      },
    ],
  },
  {
    title: '민구 (주방)',
    rows: [
      { bottom: 156, scale: 2, items: KITCHEN_POSE_ITEMS.slice(0, POSES_PER_ROW) },
      { bottom: 300, scale: 2, items: KITCHEN_POSE_ITEMS.slice(POSES_PER_ROW) },
    ],
  },
  {
    title: '민구 (이야기)',
    rows: [
      { bottom: 156, scale: 2, items: STORY_POSE_ITEMS.slice(0, POSES_PER_ROW) },
      { bottom: 300, scale: 2, items: STORY_POSE_ITEMS.slice(POSES_PER_ROW) },
    ],
  },
  {
    title: '새미·다온',
    rows: [
      {
        bottom: 156,
        scale: 2,
        items: SAEMI_POSES.map((pose) => single(SAEMI_POSE_LABELS[pose], SPRITE_KEYS.saemi(pose))),
      },
      {
        bottom: 296,
        scale: 2,
        items: DAON_POSES.map((pose) => single(DAON_POSE_LABELS[pose], SPRITE_KEYS.daon(pose))),
      },
    ],
  },
  standingPage('민구 큰 그림', MINGU_OUTFITS.map(minguStandings)),
  standingPage('새미·다온 큰 그림', [
    SAEMI_MOODS.map((mood) => single(`새미 ${MOOD_LABELS[mood]}`, SPRITE_KEYS.saemiStanding(mood))),
    ...DAON_OUTFITS.map(daonStandings),
  ]),
  {
    title: '케이크 한 판·탁자',
    rows: [
      {
        bottom: 152,
        scale: 3,
        items: [
          single('딸기 케이크', SPRITE_KEYS.cake),
          single('레몬 파운드 케이크', SPRITE_KEYS.lemonCake('loaf')),
          single('한 조각', SPRITE_KEYS.lemonCake('slice')),
          single('한 입 먹은 조각', SPRITE_KEYS.lemonCake('bitten')),
        ],
      },
      { bottom: 280, scale: 2, items: [single('창가 탁자', SPRITE_KEYS.stageTable)] },
    ],
  },
  {
    title: '화면 조각',
    rows: [
      {
        bottom: 160,
        scale: 3,
        items: [
          single('별', SPRITE_KEYS.starFull),
          single('빈 별', SPRITE_KEYS.starEmpty),
          single('동전', SPRITE_KEYS.coin),
          single('소리', SPRITE_KEYS.speaker),
          single('소리 끔', SPRITE_KEYS.speakerMuted),
          single('짚는 손', SPRITE_KEYS.hand),
        ],
      },
      {
        bottom: 290,
        scale: 3,
        items: [
          single('정산 별', SPRITE_KEYS.bigStarFull),
          single('정산 빈 별', SPRITE_KEYS.bigStarEmpty),
        ],
      },
    ],
  },
  {
    title: '로고·큰 글자',
    rows: [
      { bottom: 124, scale: 1, items: LOGO_ITEMS },
      {
        bottom: 220,
        scale: 2,
        items: PLAIN_WORD_ITEMS.slice(0, PLAIN_WORDS_PER_ROW),
      },
      {
        bottom: 300,
        scale: 2,
        items: PLAIN_WORD_ITEMS.slice(PLAIN_WORDS_PER_ROW),
      },
    ],
  },
  {
    title: '콤보',
    rows: stackRows(splitRows(COMBO_WORD_ITEMS, COMBO_WORDS_PER_ROW), COMBO_ROWS),
  },
  {
    title: '타이틀 배경',
    rows: [{ bottom: BACKDROP_BOTTOM, scale: 1, items: [single('', SPRITE_KEYS.titleBackdrop)] }],
  },
  {
    title: '메뉴 배경',
    rows: [
      { bottom: SCREEN.height, scale: 1, items: [single('', SPRITE_KEYS.menuBackdrop('wide'))] },
    ],
  },
  {
    title: '세로 메뉴 배경',
    rows: [
      {
        bottom: SCREEN.height,
        scale: 1,
        items: [{ ...single('', SPRITE_KEYS.menuBackdrop('tall')), isTurned: true }],
      },
    ],
  },
  ...BACKDROP_IDS.map((id) => ({
    title: `이야기 배경: ${BACKDROP_LABELS[id]}`,
    rows: [
      {
        bottom: BACKDROP_BOTTOM,
        scale: 1,
        items: [single('', SPRITE_KEYS.stageBackdrop(id))],
      },
    ],
  })),
  ...splitRows(RAIN_ITEMS, RAIN_PER_PAGE).map((items) => ({
    title: '창밖의 비',
    rows: [{ bottom: 220, scale: 1, items }],
  })),
  ...ALLEY_PAGES,
];

export class GalleryScene extends Phaser.Scene {
  constructor() {
    super('Gallery');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    let pageIndex = 0;
    let shown = this.addPage(pageIndex);
    addPressAnywhere(this, () => {
      shown.destroy();
      pageIndex = (pageIndex + 1) % PAGES.length;
      shown = this.addPage(pageIndex);
    });
  }

  private addPage(index: number): Phaser.GameObjects.Container {
    const page = this.add.container();
    const { title, rows } = PAGES[index] ?? { title: '', rows: [] };
    // 화면을 다 덮는 배경 위에서도 보이게 글자를 나중에 얹는다
    for (const row of rows) page.add(this.addRow(row));
    page.add(this.addLabel(SCREEN.width / 2, TITLE_Y, `${title} (${index + 1}/${PAGES.length})`));
    page.add(this.addLabel(SCREEN.width / 2, SCREEN.height - HELP_BOTTOM_MARGIN, '누르면 다음 장'));
    return page;
  }

  private addRow({ bottom, scale, items }: GalleryRow): Phaser.GameObjects.GameObject[] {
    const widths = items.map((item) => this.itemWidth(item) * scale);
    const rowWidth = widths.reduce((sum, width) => sum + width, 0) + ITEM_GAP * (items.length - 1);
    let left = Math.round(SCREEN.width / 2 - rowWidth / 2);

    return items.flatMap((item, index) => {
      const width = widths[index] ?? 0;
      const centerX = left + width / 2;
      left += width + ITEM_GAP;
      const images = item.layers.map((key) => {
        const image = this.add.image(centerX, bottom, key).setOrigin(0.5, 1).setScale(scale);
        return item.isTurned ? image.setOrigin(0, 0.5).setAngle(-90) : image;
      });
      return [...images, this.addLabel(centerX, bottom + LABEL_GAP, item.label)];
    });
  }

  /** 겹쳐 그릴 그림 중 가장 넓은 것의 너비. 불러온 그림에서 잰다 */
  private itemWidth(item: GalleryItem): number {
    const sizes = item.layers.map((key) => this.textures.get(key).getSourceImage());
    return Math.max(...sizes.map(({ width, height }) => (item.isTurned ? height : width)));
  }

  private addLabel(centerX: number, top: number, text: string): Phaser.GameObjects.GameObject {
    return addPixelText(this, {
      x: centerX,
      y: top,
      text,
      color: TEXT_COLORS.normal,
      align: 'center',
    });
  }
}
