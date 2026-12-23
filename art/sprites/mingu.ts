import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { flipped, mirrored, moved, stackParts, type Part, type PartCanvas } from '../part.ts';
import { drawOutline, outlined, type SpriteSource } from '../sprite.ts';
import { BED_FOOT, BED_FOOT_TUCKED_IN } from './stage/bed.ts';

// 민구: 덩치 큰 전직 격투기 선수. 새미보다 키가 크고 어깨가 넓다.
// 짧은 머리, 굵은 눈썹, 남색 티셔츠 위에 분홍 프릴 앞치마, 흰 테이핑을 감은 손.
// 조각은 모두 32×48 기준으로 적는다. 자세가 바뀌어도 발이 제자리에 있게 그림 크기는 모두 같다.

const CANVAS: PartCanvas = { width: 48, height: 56, left: 8, top: 8 };

// ── 머리 ──

const HEAD = mirrored(2, [
  '...........H..HH',
  '..........HHHHHH',
  '.........HHHHGHH',
  '........HHHHHHHH',
  '........HHHHHHHH',
  '........HHSSSSSS',
  '........HSSSSSSS',
  '........HSSSSSSS',
  '.......sSSSSSSSS',
  '.......sSSSSSSSs',
  '........SSSSSSSS',
  '........SSSSSSSS',
  '........sSSSSSSS',
  '.........sSSSSSS',
  '..........sSSSSS',
]);

/** 눈꼬리에서 볼로 내려가는 비스듬한 흉터 (보는 사람 기준 오른쪽) */
const SCAR: Part = { left: 20, top: 10, rows: ['..O', '.O.', 'O..'] };

/** 굵은 눈썹에 꾹 다문 입. 평소 얼굴이다 */
const FIRM_FACE = mirrored(9, [
  '..........KKK...',
  '...........dd...',
  '................',
  '................',
  '.............KKK',
]);
/** 입꼬리만 겨우 올라간다 */
const PROUD_FACE = mirrored(9, [
  '..........KKK...',
  '...........dd...',
  '................',
  '.........bb.K...',
  '.............KKK',
]);
/** 눈썹 안쪽이 올라가고 눈을 내리깐다 */
const GLOOMY_FACE = mirrored(8, [
  '............KK..',
  '..........KK....',
  '................',
  '..........ddd...',
  '................',
  '..............KK',
  '.............K..',
]);
/** 눈이 휘둥그레지고 입이 벌어진다 */
const SHOCKED_FACE = mirrored(7, [
  '..........KKK...',
  '................',
  '.........CCCC...',
  '.........CddC...',
  '.........CddC...',
  '..........CC....',
  '..............KK',
  '..............qq',
  '..............KK',
]);

const face = (expression: Part): readonly Part[] => [HEAD, expression, SCAR];

// ── 몸 ──

const LEGS = mirrored(38, [
  '.......GGGGG....',
  '.......GGGGG....',
  '.......GGHGG....',
  '.......GGHGG....',
  '.......GGHGG....',
  '.......GGHGG....',
  '......DDDDDD....',
  '......dddddd....',
]);

/** 팔꿈치 아래를 뺀 윗몸과 프릴 앞치마 */
const APRON_BODY = mirrored(17, [
  '..NNNNNNNNNNsSSS',
  '.NNNNNNNNNNNCPPP',
  '.NNNNNNNNNNCPPPP',
  '.NNNNnNNNNNCPPPP',
  '.NNNnnNNNNNCPPPP',
  '......nNNNNCPPPP',
  '......nNNNCPPPPP',
  '......nNNNCPPPPP',
  '......nNNNCPPPPP',
  '......nNNCPPPPPP',
  '......nNNCPPPPPP',
  '......nNCPPPPPPP',
  '......CCCCCCCCCC',
  '......PPPPPPPPPP',
  '......PPPPPPPPPP',
  '......PPPPPPPPPP',
  '......pPPPPPPPPP',
  '......pPPPPPPPPP',
  '......pPPPPPPPPP',
  '.....CCCCCCCCCCC',
  '.....C.C.C.C.C.C',
]);

/** 내려뜨린 팔 하나 (왼쪽) */
const LEFT_ARM: Part = {
  left: 1,
  top: 22,
  rows: ['SSSs', 'SSSs', 'SSSs', 'SsSs', 'SSSs', 'SSSs', 'CCCc', 'CCCc', 'CCcc'],
};
const ARMS_DOWN: readonly Part[] = [LEFT_ARM, flipped(LEFT_ARM)];

// ── 반죽 젓기 ──

const BOWL_ARMS = mirrored(22, [
  '.SSSs...........',
  '.SSSSs..........',
  '.sSSSSSs........',
  '..sSSSSSCCC.....',
  '....sSSSCCC.....',
  '......ssCCc.....',
]);
const BOWL = mirrored(23, [
  '..........mmmmmm',
  '..........MVVVVV',
  '..........MMMMMM',
  '..........CMMMMM',
  '...........MMMMM',
  '...........mMMMM',
  '............mmmm',
]);
const WHISK: Part = { left: 0, top: 17, rows: ['DD', 'DD', 'CC', 'CC', 'AA', 'AA', 'AA', 'AA'] };
const WHISK_LEFTS = { 'stir-1': 13, 'stir-2': 17 } as const;

const stirring = (pose: keyof typeof WHISK_LEFTS): readonly Part[] => [
  LEGS,
  APRON_BODY,
  ...face(FIRM_FACE),
  BOWL,
  moved(WHISK, WHISK_LEFTS[pose], 0),
  BOWL_ARMS,
];

// ── 내주기 ──

/** 오른팔을 들어 케이크 접시를 받쳐 든다 */
const SERVING_ARM: Part = {
  left: 26,
  top: 1,
  rows: [
    '.....QQ.....',
    '..CCCQQCCC..',
    '..CCCCCCCC..',
    '..VCVVCVCV..',
    '..VVVVVVVV..',
    '..vvvvvvvv..',
    'CCCCCCCCCCCC',
    '.cccccccccc.',
    '....CCCC....',
    '....CCCc....',
    '....SSSs....',
    '....SSSs....',
    '....SSSs....',
    '....SSSs....',
    '....SSSs....',
    '...SSSSs....',
    '...SSSs.....',
    '..NSSSs.....',
    '.NNNSs......',
    '.NNNN.......',
    '.NNN........',
  ],
};

// ── 시무룩 ──

/** 손님을 놓치면 머리 위에 뜨는 먹구름 */
const GLOOM_CLOUD: Part = {
  left: 8,
  top: -7,
  rows: [
    '......AAAA......',
    '...AAAAAAAAA....',
    '.AAAAAAAAAAAAA..',
    'AAAAAAAAAAAAAAA.',
    'aAAAaaAAAAaaAAAa',
    '.aaa..aaaa..aaa.',
  ],
};
/** 풀이 죽어 내려앉는 만큼. 어깨보다 고개가 더 처진다 */
const SLUMP = { body: 1, head: 3 } as const;

// ── 선수 시절 (인트로) ──

/** 맨몸에 금색 허리띠를 두른 빨간 반바지 */
const BARE_BODY = mirrored(17, [
  '...SSSSSSSSssSSS',
  '..SSSSSSSSSSSSSS',
  '.SSSSSSSSSSSSSSs',
  '.SSSSSSSSSSSSSSs',
  '.SSSSSsSSSSSSSss',
  '.SSSs.ssssssssSs',
  '.SSSs.sSSSSSSSSs',
  '.SSSs.sSSSSSssSs',
  '.SSSs.sSSSSSSSSs',
  '.SSSs.sSSSSSssSs',
  '.SSSs.sSSSSSSSSs',
  '......VVVVVVVVVV',
  '......vvvvvvvvvv',
  '......QQQQQQQQQQ',
  '......QCQQQQQQQQ',
  '......QCQQQQQQQQ',
  '.....QQCQQQQQQQQ',
  '.....QQCQQQQQQQQ',
  '.....QQCQQQQQQqq',
  '.....QQCQQQQQQq.',
  '.....qqqqqqqqqq.',
  '.......SSSSs....',
  '.......SSSSs....',
  '.......SSSSs....',
  '.......SSSs.....',
  '.......CCCc.....',
  '.......CCCc.....',
  '......SSSSs.....',
  '......sssss.....',
]);
/** 가슴 앞으로 올린 주먹. 빛은 왼쪽 위에서 오니, 반대쪽도 뒤집지 않고 똑같이 옮겨 그린다 */
const LEFT_GLOVE: Part = {
  left: 1,
  top: 17,
  rows: [
    '..QQQQQ..',
    '.QCCQQQQ.',
    'QQCQQQQQq',
    'QQQQQQQQq',
    'QQQQQQQqq',
    '.QQQQQqq.',
    '..qqqqq..',
    '..CCCCc..',
    '..CCCCc..',
  ],
};
const GLOVES: readonly Part[] = [LEFT_GLOVE, moved(LEFT_GLOVE, 21, 0)];
const FOREARMS: readonly Part[] = [
  { left: 1, top: 26, rows: ['.SSSSSs..', 'SSSSSs...', 'SSSSs....', '.sss.....'] },
  { left: 22, top: 26, rows: ['..SSSSSs.', '...SSSSSs', '....SSSSs', '.....sss.'] },
];

// ── 환자 시절 (인트로). 침대를 발치에서 보고 그린다 ──

const GOWN_BODY = mirrored(17, [
  '...CCCCCCCCMsSSS',
  '..CCCCCCCCCCMsSS',
  '.CCCMCCCMCCCCMSS',
  '.CCCMCCCMCCCCCMS',
  '.CCCMCCCMCCCCCCM',
  '.CCcMCCCMCCCCCCM',
  '.CCcMcCCMCCCCCCM',
  '.CCcMcCCMCCCCCCM',
  '.CCcMcCCMCCCCCCM',
  '.CCcMcCCMCCCCCCM',
  '.CCCMCCCMCCCCCCM',
  '.SSSSSCCMCCCCCCM',
]);
const NOSE_PLASTER: Part = { left: 14, top: 10, rows: ['CCCC', 'cCCc'] };
/** 이불 밖으로 나온, 석고를 감은 발. 이불과 둘 다 밝은 색이라 안쪽에도 테두리를 둘러야 보인다 */
const LEG_CAST: Part = {
  left: 15,
  top: 25,
  rows: drawOutline(
    [
      '.............',
      '....SSSSS....',
      '..SSsSsSsS...',
      '..CCCCCCCCc..',
      '.CCCCCCCCCcc.',
      '.CCCCCCCCCcc.',
      '.CcccccccCcc.',
      '.CCCCCCCCCcc.',
      '.CCCCCCCCccc.',
      '..CCCCCcccc..',
      '.............',
    ],
    'K',
  ),
};

/** 베개에 파묻힌 머리 */
const LYING_HEAD = [...face(FIRM_FACE), NOSE_PLASTER].map((part) => moved(part, 0, 1));

// ── 넘어짐 (엔딩). 의자째로 탁자 뒤로 넘어가서 두 발과 의자 다리만 보인다 ──

/** 뒤로 넘어가 하늘을 보는 의자의 앉는 판과 앞다리 */
const TIPPED_CHAIR = mirrored(14, [
  'VV..............',
  'VV..............',
  'VV..............',
  'VV..............',
  'VV..............',
  'VVpppppppppppppp',
  'VVpppppppppppppp',
  'VVVVVVVVVVVVVVVV',
  'vvvvvvvvvvvvvvvv',
]);

const LEFT_LEG_UP: Part = {
  left: 4,
  top: 6,
  rows: [
    '.dddddd...',
    '.DDDDDDD..',
    '.DDDDDDDD.',
    '...DDDDD..',
    '...GGGGG..',
    '...GGGGG..',
    '...GGGGH..',
    '....GGGGH.',
    '....GGGGH.',
    '....GGGGH.',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
    '.....GGGGH',
  ],
};
/** 다리를 따라 뒤집힌 앞치마 */
const FLIPPED_APRON = mirrored(18, [
  '...........C.C.C',
  '.........CCCCCCC',
  '........CPPPPPPP',
  '.......CPPPPPPPP',
  '.......PPPPPPPPP',
  '......PPPPPPPPPP',
  '......pPPPPPPPPP',
]);
/** 쿵 하고 튀는 별 */
const IMPACT_STARS: readonly Part[] = [
  { left: -5, top: 9, rows: ['..V..', '..V..', 'VVCVV', '..V..', '..V..'] },
  { left: 33, top: 5, rows: ['.V.', 'VCV', '.V.'] },
];

// ── 놀람 (엔딩) ──

const RAISED_ARM: Part = {
  left: -2,
  top: 7,
  rows: [
    '.SS.S...',
    'SSSSS...',
    'SSSSs...',
    '.CCCc...',
    '.CCCc...',
    '.SSSs...',
    '.SSSs...',
    '.SSSSs..',
    '..SSSs..',
    '..SSSNN.',
    '..NNNNN.',
    '..NNNNN.',
    '...NNNN.',
  ],
};

// ── 자세 ──

/** 어깨와 고개가 처진 몸 */
const SLUMPED: readonly Part[] = [
  LEGS,
  ...[APRON_BODY, ...ARMS_DOWN].map((part) => moved(part, 0, SLUMP.body)),
  ...face(GLOOMY_FACE).map((part) => moved(part, 0, SLUMP.head)),
];

const POSES: Readonly<Record<MinguPose, readonly Part[]>> = {
  stand: [LEGS, APRON_BODY, ...ARMS_DOWN, ...face(FIRM_FACE)],
  'stir-1': stirring('stir-1'),
  'stir-2': stirring('stir-2'),
  serve: [LEGS, APRON_BODY, LEFT_ARM, SERVING_ARM, ...face(PROUD_FACE)],
  sulk: [...SLUMPED, GLOOM_CLOUD],
  fighter: [BARE_BODY, ...GLOVES, ...FOREARMS, ...face(FIRM_FACE)],
  lying: [...LYING_HEAD, BED_FOOT_TUCKED_IN, LEG_CAST],
  patient: [...face(FIRM_FACE), GOWN_BODY, NOSE_PLASTER, BED_FOOT, LEG_CAST],
  sad: SLUMPED,
  surprised: [LEGS, APRON_BODY, RAISED_ARM, flipped(RAISED_ARM), ...face(SHOCKED_FACE)],
  fallen: [TIPPED_CHAIR, LEFT_LEG_UP, flipped(LEFT_LEG_UP), FLIPPED_APRON, ...IMPACT_STARS],
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  outlined(`mingu-${pose}`, stackParts(CANVAS, POSES[pose])),
);
