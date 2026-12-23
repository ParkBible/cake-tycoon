import { MINGU_POSES, type MinguPose } from '../../src/data/people.ts';
import { mirrored, moved, stackParts, type Part, type PartCanvas } from '../part.ts';
import { outlined, type SpriteSource } from '../sprite.ts';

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
const ARMS_DOWN = mirrored(22, [
  '.SSSs...........',
  '.SSSs...........',
  '.SSSs...........',
  '.SsSs...........',
  '.SSSs...........',
  '.SSSs...........',
  '.CCCc...........',
  '.CCCc...........',
  '.CCcc...........',
]);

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
/** 고개와 어깨가 내려앉는 만큼 */
const SLUMP = 3;

// ── 자세 ──

const POSES: Readonly<Record<MinguPose, readonly Part[]>> = {
  stand: [LEGS, APRON_BODY, ARMS_DOWN, ...face(FIRM_FACE)],
  'stir-1': stirring('stir-1'),
  'stir-2': stirring('stir-2'),
  serve: [LEGS, APRON_BODY, LEFT_ARM, SERVING_ARM, ...face(PROUD_FACE)],
  sulk: [
    LEGS,
    moved(ARMS_DOWN, 0, 1),
    moved(APRON_BODY, 0, 1),
    ...face(GLOOMY_FACE).map((part) => moved(part, 0, SLUMP)),
    GLOOM_CLOUD,
  ],
};

export const MINGU: readonly SpriteSource[] = MINGU_POSES.map((pose) =>
  outlined(`mingu-${pose}`, stackParts(CANVAS, POSES[pose])),
);
