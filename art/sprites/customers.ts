import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../../src/data/customers.ts';
import { colored, mirrored, stackParts, type Part, type PartCanvas } from '../part.ts';
import { outlined, type SpriteSource } from '../sprite.ts';

// 카운터 너머의 손님. 허리 아래는 카운터에 가려지니 윗몸만 32×34로 그린다.
// 몸, 얼굴, 머리를 따로 그려 두고 겹쳐서 여러 사람을 만든다. 모두 왼쪽 반만 적고 좌우로 펼친다.

const CANVAS: PartCanvas = { width: 32, height: 34, left: 0, top: 0 };

// ── 얼굴 ──

const HEAD = mirrored(4, [
  '..........SSSSSS',
  '.........SSSSSSS',
  '........SSSSSSSS',
  '........SSSSSSSS',
  '........SSSSSSSS',
  '........SSSSSSSS',
  '.......sSSSSSSSS',
  '.......sSSSSSSSS',
  '........SSSSSSSS',
  '........SSSSSSSS',
  '........sSSSSSSS',
  '.........sSSSSSS',
  '..........ssssSS',
  '.............sss',
  '.............SSS',
]);

/** 눈·볼·입. 찡그리면 눈썹이 서고 입꼬리가 내려간다. 눈썹이 앞머리에 묻히지 않게 머리 위에 겹친다 */
const FACES: Readonly<Record<CustomerMood, Part>> = {
  calm: mirrored(9, [
    '...........dd...',
    '...........dd...',
    '................',
    '.........bb..O..',
    '..............OO',
  ]),
  upset: mirrored(8, [
    '..........dd....',
    '...........ddd..',
    '...........dd...',
    '................',
    '................',
    '.........bb...OO',
    '.............O..',
  ]),
};

// ── 옷 (바탕 M, 그늘 m으로 그리고 색을 바꿔 쓴다) ──

const SWEATER = mirrored(18, [
  '..........MMMMsS',
  '........MMMMMMMs',
  '.......MMMMMMMMM',
  '......MMMMMMMMMM',
  '......MMMMMMMMMM',
  '......MMMMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmMMMMMMM',
  '......MMmmmmmmmm',
  '......MMmMMMMMMM',
  '......mmmMMMMMMM',
]);

/** 둥근 옷깃 */
const COLLAR = mirrored(18, ['..........CCCC..', '..........CCCCCC', '...........cCCC.']);

/** 앞이 트인 겉옷 안의 흰 셔츠와 넥타이 */
const SHIRT_AND_TIE = mirrored(18, [
  '.............CCC',
  '............CCCn',
  '............CCCn',
  '.............CCn',
  '.............CCn',
  '..............Cn',
  '..............Cn',
  '..............Cn',
  '...............C',
]);

/** 세일러 옷깃과 리본 */
const SAILOR = mirrored(18, [
  '.........nnnn...',
  '.........nnnnn..',
  '..........nnnnPP',
  '...........nnPPp',
  '.............P.P',
]);

const SHAWL = mirrored(18, [
  '.........CCCC...',
  '.......CCCCCCC..',
  '......CCCCCCCCC.',
  '.....CCCCCCCCCCC',
  '.....CCCCCCCCCCv',
  '.....cCCCCCCCCCC',
  '......c.c.c.c.c.',
]);

/** 넓은 어깨 장식과 금 목걸이 */
const NOBLE_TRIM = mirrored(18, [
  '..............SS',
  '.........VSSSSSS',
  '......CCCCVSSSSS',
  '.....CCCCCCVVSSS',
  '.....CCCCCCC.VVq',
  '......cCcCc.....',
]);

// ── 머리 (바탕 Y, 그늘 y, 윤기 L로 그리고 색을 바꿔 쓴다) ──

const BOB_HAIR = mirrored(1, [
  '...........YYYYY',
  '.........YYYYYYY',
  '........YYYYYYYY',
  '.......YYYLLLLYY',
  '......YYYYYYYYYY',
  '......YYYYYYYYYY',
  '......YYYYYYYYYY',
  '......YYy.YY.YYY',
  '......YYy.......',
  '......YYy.......',
  '......YYy.......',
  '......YYy.......',
  '......YYy.......',
  '......YYYy......',
  '.......YYy......',
]);

const SHORT_HAIR = mirrored(1, [
  '..........YY.YYY',
  '.........YYYYYYY',
  '........YYYYYYYY',
  '.......YYYLLYYYY',
  '.......YYYYYYYYY',
  '.......YYYYYYYYY',
  '.......YYy.YYy.Y',
  '.......Yy.......',
  '.......y........',
]);

/** 양 갈래로 묶은 머리 */
const PIGTAIL_HAIR = mirrored(1, [
  '...........YYYYY',
  '.........YYYYYYY',
  '........YYYYYYYY',
  '.......YYYLLLLYY',
  '.......YYYYYYYYY',
  '.......YYYYYYYYY',
  '...PP..YYYYYYYYy',
  '..PPP.YYy.YYy.y.',
  '...YPPYy........',
  '..YYYYY.........',
  '..YYYY..........',
  '..YYYY..........',
  '..YYYy..........',
  '..YYYy..........',
  '...YYy..........',
  '...YYy..........',
  '....y...........',
]);

/** 위로 틀어 올린 머리 */
const BUN_HAIR = mirrored(1, [
  '.............YYY',
  '............YYYY',
  '............yYYY',
  '..........YYyyyy',
  '........YYYLLLYY',
  '.......YYYYYYYYY',
  '.......YYYYYYYYy',
  '......YYYYYYYy..',
  '......YYy.......',
  '......YYy.......',
  '.......y........',
]);
/** 콧수염. 입 바로 위를 덮는다 */
const MUSTACHE = mirrored(12, ['.............AAA', '............AAA.']);

/** 동그란 안경 */
const GLASSES = mirrored(9, ['..........aaaa..', '.........a....aa', '..........aaaa..']);

const MESSY_HAIR = mirrored(1, [
  '........Y..YY..Y',
  '........YYYYYYYY',
  '......YYYYYYYYYY',
  '.......YYYLLYYYY',
  '......YYYYYYYYYY',
  '.......YYYYYYYYY',
  '.......YYyYY.YYy',
  '.......Yy.y...y.',
  '.......y........',
]);

/** 돌돌 만 긴 머리 */
const RINGLET_HAIR = mirrored(3, [
  '........YYYYYYYY',
  '.......YYYLLLYYY',
  '......YYYYYYYYYY',
  '.....YYYYYYYYYYY',
  '.....YYYYYYy.yYY',
  '.....YYYy.......',
  '....YYYy........',
  '....yYYy........',
  '....YYYy........',
  '....YYyy........',
  '....yYYY........',
  '....YYYy........',
  '....YYyy........',
  '....yYYY........',
  '....YYYy........',
  '....YYyy........',
  '.....yYY........',
  '......y.........',
]);
const CROWN = mirrored(1, [
  '.........V...V.V',
  '.........VV.VVVV',
  '.........VVVVQVV',
  '.........vvvvvvv',
]);

/** 챙 넓은 밀짚모자와 그 밑으로 나온 머리 */
const STRAW_HAT = mirrored(1, [
  '...........VVVVV',
  '..........VVVVVV',
  '..........VVvVVv',
  '..........PPPPPP',
  '....VVVVVVVVVVVV',
  '...VVVvVVvVVvVVv',
  '.....vvvvvvvvvvv',
]);
const HAIR_UNDER_HAT = mirrored(7, [
  '.......YYYYYYYYY',
  '.......YYy.YY.YY',
  '.......YYy......',
  '.......Yy.......',
  '.......y........',
]);

/** 옷에 겹치는 가로줄 */
const STRIPES = mirrored(20, [
  '.......MMMMMMMMM',
  '................',
  '................',
  '......MMmMMMMMMM',
  '................',
  '................',
  '......MMmMMMMMMM',
  '................',
  '................',
  '......MMmMMMMMMM',
]);

const SWEAT_DROP: Part = {
  left: 26,
  top: 2,
  rows: ['..B..', '..B..', '.BBB.', 'BBBBB', 'BCBBB', 'BCBBB', '.BBB.'],
};
/** 화난 표시. 원래 크기에서는 얼굴만으로 표정이 잘 안 보여서, 찡그릴 때 왼쪽 위에 붙인다 */
const ANGER_MARK: Part = {
  left: 1,
  top: 1,
  rows: ['.Q.Q.', 'QQ.QQ', '.....', 'QQ.QQ', '.Q.Q.'],
};

// ── 손님 ──

/** 아래에 깔리는 것부터 적는다. 'face' 자리에는 표정에 맞는 얼굴이 들어간다 */
const LOOKS: Readonly<Record<CustomerLook, readonly (Part | 'face')[]>> = {
  bob: [SWEATER, COLLAR, HEAD, colored(BOB_HAIR, { Y: 'D', y: 'd', L: 'Y' }), 'face'],
  short: [
    colored(SWEATER, { M: 'V', m: 'v' }),
    HEAD,
    colored(SHORT_HAIR, { Y: 'H', y: 'H', L: 'G' }),
    'face',
  ],
  student: [colored(SWEATER, { M: 'C', m: 'c' }), SAILOR, HEAD, PIGTAIL_HAIR, 'face'],
  granny: [
    colored(SWEATER, { M: 'p', m: 'O' }),
    SHAWL,
    HEAD,
    colored(BUN_HAIR, { Y: 'A', y: 'a', L: 'C' }),
    'face',
    GLASSES,
  ],
  curly: [colored(SWEATER, { M: 'F', m: 'f' }), COLLAR, HEAD, RINGLET_HAIR, 'face'],
  messy: [
    colored(SWEATER, { M: 'B', m: 'U' }),
    HEAD,
    colored(MESSY_HAIR, { Y: 'L', y: 'Y', L: 'V' }),
    'face',
  ],
  bun: [
    colored(SWEATER, { M: 'U', m: 'u' }),
    HEAD,
    colored(BUN_HAIR, { Y: 'H', y: 'H', L: 'G' }),
    'face',
  ],
  grandpa: [
    colored(SWEATER, { M: 'Y', m: 'y' }),
    SHIRT_AND_TIE,
    HEAD,
    colored(SHORT_HAIR, { Y: 'A', y: 'a', L: 'C' }),
    'face',
    MUSTACHE,
  ],
  relaxed: [
    colored(SWEATER, { M: 'C', m: 'c' }),
    STRIPES,
    HEAD,
    colored(HAIR_UNDER_HAT, { Y: 'y', y: 'd' }),
    'face',
    STRAW_HAT,
  ],
  hurried: [
    colored(SWEATER, { M: 'Q', m: 'q' }),
    SHIRT_AND_TIE,
    HEAD,
    colored(MESSY_HAIR, { Y: 'D', y: 'd', L: 'Y' }),
    'face',
    SWEAT_DROP,
  ],
  noble: [
    colored(SWEATER, { M: 'u', m: 'H' }),
    HEAD,
    NOBLE_TRIM,
    colored(RINGLET_HAIR, { Y: 'H', y: 'G', L: 'G' }),
    'face',
    CROWN,
  ],
};

function drawCustomer(look: CustomerLook, mood: CustomerMood): SpriteSource {
  const layers = LOOKS[look].map((layer) => (layer === 'face' ? FACES[mood] : layer));
  if (mood === 'upset') layers.push(ANGER_MARK);
  return outlined(`customer-${look}-${mood}`, stackParts(CANVAS, layers));
}

export const CUSTOMERS: readonly SpriteSource[] = CUSTOMER_LOOKS.flatMap((look) =>
  CUSTOMER_MOODS.map((mood) => drawCustomer(look, mood)),
);
