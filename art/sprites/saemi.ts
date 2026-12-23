import { SAEMI_POSES, type SaemiPose } from '../../src/data/people.ts';
import { flipped, mirrored, stackParts, type Part, type PartCanvas } from '../part.ts';
import { outlined, type SpriteSource } from '../sprite.ts';

// 새미: 밝은 갈색 머리, 선한 눈매(동그란 눈, 눈동자 빛, 위 눈꺼풀이 바깥으로 갈수록 한 칸 처짐), 민트 카디건.
// 조각은 모두 32×48 기준으로 적는다. 팔을 들어도 그림 크기가 같게 양옆을 조금 비워 둔다.

const CANVAS: PartCanvas = { width: 40, height: 48, left: 4, top: 0 };

const HEAD = mirrored(6, [
  '...........YYYYY',
  '.........YYYYYYY',
  '........YYYYYYYY',
  '.......YYYYYYYYY',
  '......YYYYYYYYYY',
  '.....YYYYLLLLLLL',
  '.....YYYYYYYYYYY',
  '....YYYYYYYYYYYY',
  '....YYYYYYYYYYYY',
  '....YYYyYYSYYYSY',
  '....YYYyYSSSSSSS',
  '....YYYyYSSSSSSS',
  '....YYYyYSSSSSSS',
  '....YYYyYSSSSSSS',
  '....YYYyySSSSSSS',
  '....YYYyySSSSSSS',
  '....YYYyySSSSSSS',
  '....YYYyyysSSSSS',
  '....YYYyyyyysSSS',
  '.....YYY........',
  '.....YYy........',
  '.....Yy.........',
  '.....y..........',
]);

/** 오른쪽 머리에 꽂은 분홍 머리핀 */
const HAIRPIN: Part = { left: 21, top: 12, rows: ['PP', 'Pp'] };

const GENTLE_FACE = mirrored(17, [
  '...........ddd..',
  '..........ddCd..',
  '...........dd...',
  '..........bb....',
  '...............O',
]);
/** 말하느라 입을 벌린다 */
const TALKING_FACE = mirrored(17, [
  '...........ddd..',
  '..........ddCd..',
  '...........dd...',
  '..........bb....',
  '..............OO',
  '...............q',
]);
/** 눈을 감고 활짝 웃는다 */
const LAUGHING_FACE = mirrored(18, [
  '...........dd...',
  '..........d..d..',
  '................',
  '..........bb..qq',
  '..............OO',
]);

const BODY = mirrored(25, [
  '........MMMMMMCC',
  '........MMMMMMCC',
  '.......MMMMMMMCC',
  '........mMMMMMCC',
  '.........MMMMMCC',
  '.........MMMMMCC',
  '.........MMMMMCC',
  '.........PPPPPPP',
  '.........CCCCCCC',
  '.........CCCCCCC',
  '.......CCCCCCCCC',
  '.......CCCCCCCCC',
  '......cCCCCCCCCC',
  '......cccccccccc',
  '..........SSs...',
  '..........SSs...',
  '..........SSs...',
  '..........CCC...',
  '..........CCC...',
  '.........DDDD...',
  '.........dddd...',
]);

const LEFT_ARM: Part = {
  left: 6,
  top: 28,
  rows: ['MM.', 'MMm', 'MMm', 'MMm', 'MMm', 'SSs', 'SSs'],
};
/** 검지를 세운 팔. "여기 보세요" 하는 손짓 */
const POINTING_ARM: Part = {
  left: 23,
  top: 12,
  rows: [
    '.........S..',
    '.........S..',
    '.........S..',
    '.........S..',
    '.......SSSS.',
    '.......SSSs.',
    '.......SSSs.',
    '........Ss..',
    '.......MMMM.',
    '.......MMMm.',
    '......MMMMm.',
    '......MMMm..',
    '.....MMMMm..',
    '.....MMMm...',
    '....MMMMm...',
    '..MMMMMm....',
    '.MMMMMm.....',
    '.MMMmm......',
  ],
};
/** 가슴 앞에서 두 손을 모은다 */
const CLASPED_ARMS = mirrored(28, [
  '......MMM.......',
  '......MMMm......',
  '......MMMMm...SS',
  '......mMMMMMMSSS',
  '.......mMMMMMSSS',
  '.........mmmm.ss',
]);

const POSES: Readonly<Record<SaemiPose, readonly Part[]>> = {
  stand: [BODY, LEFT_ARM, flipped(LEFT_ARM), HEAD, HAIRPIN, GENTLE_FACE],
  explain: [BODY, LEFT_ARM, POINTING_ARM, HEAD, HAIRPIN, TALKING_FACE],
  laugh: [BODY, CLASPED_ARMS, HEAD, HAIRPIN, LAUGHING_FACE],
};

export const SAEMI: readonly SpriteSource[] = SAEMI_POSES.map((pose) =>
  outlined(`saemi-${pose}`, stackParts(CANVAS, POSES[pose])),
);
