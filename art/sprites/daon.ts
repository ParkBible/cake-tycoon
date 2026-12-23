import { DAON_POSES, type DaonPose } from '../../src/data/people.ts';
import { flipped, mirrored, moved, stackParts, type Part, type PartCanvas } from '../part.ts';
import { outlined, type SpriteSource } from '../sprite.ts';
import { BED_FOOT } from './stage/bed.ts';

// 다온: 정수리에 노란 끈으로 묶은 사과머리, 짙은 갈색 단발. 아이라서 머리가 크고 키가 가장 작다.
// 조각은 모두 32×48 기준으로 적는다. 침대가 들어가게 양옆을 넓게 비워 둔다.

const CANVAS: PartCanvas = { width: 48, height: 48, left: 8, top: 0 };

/** 분수처럼 솟은 머리 */
const TUFT: Part = {
  left: 11,
  top: 9,
  rows: ['..D....D..', '.DDD.DDDD.', 'DDDDDDDDDd', 'D.DDDDDd.d', '...DDDd...', '...VVVv...'],
};
const HEAD = mirrored(15, [
  '..........DDDDDD',
  '........DDDDDDDD',
  '.......DDDDDDDDD',
  '......DDDDDDDDDD',
  '......DDDDDDDDDD',
  '.....DDDDDDDDDDD',
  '.....DDDDdDDDdDD',
  '.....DDDsDDsDDDs',
  '.....DDSSSSSSSSS',
  '.....DDSSSSSSSSS',
  '.....DDSSSSSSSSS',
  '.....DDSSSSSSSSS',
  '.....DDSSSSSSSSS',
  '.....dDDSSSSSSSS',
  '.....dddsSSSSSSS',
  '......dd..ssSSSS',
]);
const HAIR_SHINE: Part = { left: 9, top: 17, rows: ['.YYY', 'YY..'] };
const FACE = mirrored(24, [
  '..........dd....',
  '..........dd....',
  '..........DD....',
  '.......bb.......',
  '..............O.',
  '...............O',
]);
/** 빛은 왼쪽 위에서 온다 */
const EYE_LIGHTS: readonly Part[] = [10, 20].map((left) => ({ left, top: 24, rows: ['C'] }));

/** 흰 깃에 분홍 리본을 단 노란 원피스 */
const DRESS = mirrored(31, [
  '.........VCCCCCC',
  '........VVVCCCpP',
  '........VVVVVVpP',
  '.........VVVVVVV',
  '.........VVVVVVV',
  '........VVVVVVVV',
  '........VVVVVVVV',
  '.......VVVVVVVVV',
  '.......vVVVVVVVV',
  '......CCCCCCCCCC',
  '......C.C.C.C.C.',
  '..........SSs...',
  '..........SSs...',
  '..........CCC...',
  '.........QQQQ...',
  '.........qqqq...',
]);
const LEFT_ARM: Part = {
  left: 6,
  top: 32,
  rows: ['.VV', 'VVV', 'VVv', 'SS.', 'SS.', 'SS.'],
};

const GOWN = mirrored(31, [
  '.........CCCMSSS',
  '.......CCCCCCMSS',
  '......CCMCCMCCMS',
  '......CCMCCMCCCM',
  '......CCMCCMCCCM',
  '......CCMCCMCCCM',
]);
/** 침대에 앉으면 이불 위로 어깨까지 보일 만큼 올라온다 */
const SITTING_RISE = 8;

const HEAD_PARTS: readonly Part[] = [TUFT, HEAD, HAIR_SHINE, FACE, ...EYE_LIGHTS];

const POSES: Readonly<Record<DaonPose, readonly Part[]>> = {
  patient: [...[GOWN, ...HEAD_PARTS].map((part) => moved(part, 0, -SITTING_RISE)), ...BED_FOOT],
  dress: [DRESS, LEFT_ARM, flipped(LEFT_ARM), ...HEAD_PARTS],
};

export const DAON: readonly SpriteSource[] = DAON_POSES.map((pose) =>
  outlined(`daon-${pose}`, stackParts(CANVAS, POSES[pose])),
);
