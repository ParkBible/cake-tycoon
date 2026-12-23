import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../../src/data/customers.ts';
import { centeredOn } from '../centered.ts';
import { box, ellipse, shifted, without, type Mask } from '../mask.ts';
import { MINI_COLORS, drawMini, stamped, type Layer, type MiniCanvas } from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 카운터 너머로 윗몸만 보이는 손님. 말풍선을 보기 전에 누구인지 알 수 있게 머리 모양과 옷 색으로 나눈다.

const CANVAS: MiniCanvas = { width: 32, height: 34, centerX: 16, groundY: 34 };
const CX = CANVAS.centerX;
const { shape, symmetric, pair, stampMirrored } = centeredOn(CX);

/** 카운터에 가려지는 아래쪽은 도화지 밖까지 그려서, 잘린 자리에 테두리가 생기지 않게 한다 */
const BODY = symmetric([4, 24], [9, 26], [11, 31], [11, 40]);

// ── 옷 ──

const top =
  (material: Material, base: Tone = 3): Layer =>
  (p) => {
    p.cel(BODY, material, { base, line: base === 4 ? 1 : 0 });
    for (const x of [-7, 6]) p.fill(box(CX + x, 31, 1, 3), tone(material, base === 4 ? 2 : 1));
  };
const COLLAR = stamped(['ccc..ccc', '.cccccc.'], CX - 4, 26);
const SAILOR: Layer = (p) => {
  for (const flap of pair(shape([0, 25], [-7, 25], [-6, 30], [-1, 30]))) p.cel(flap, 'navy');
  p.stamp(['hh.hh', '.hhh.', 'h...h'], CX - 2, 29, MINI_COLORS);
};
const SHAWL: Layer = (p) => {
  for (const side of pair(shape([1, 27], [-5, 24], [-12, 29], [-12, 33], [-6, 32], [1, 33]))) {
    p.cel(side, 'cream', { base: 4, line: 1 });
  }
};
const SHIRT_AND_TIE = stamped(['ccqqcc', '.cRRc.', '.cRRc.', '..RR..', '..qq..'], CX - 3, 26);
const STRIPES: Layer = (p) => {
  for (const y of [29, 32]) p.fill(box(CX - 9, y, 18, 1), tone('sage', 2));
};
const NOBLE_TRIM: Layer = (p) => {
  p.stamp(['cccccccc', '.cCccCc.'], CX - 4, 26, MINI_COLORS);
  p.stamp(['gg', 'GG'], CX - 1, 28, MINI_COLORS);
};

// ── 머리 ──

const HEAD: Layer = (p) => {
  p.cel(symmetric([8, 7], [11, 14], [10, 21], [5, 25]), 'skin', { line: 1 });
};

/** 어두운 머리는 바탕도 한 단계 어둡게 칠해야 까맣게 보인다 */
const baseOf = (hair: Material): Tone => (hair === 'night' ? 2 : 3);
const SHINE = ellipse(CX, 14, 9, 8);
const hairPiece =
  (mask: Mask, hair: Material): Layer =>
  (p) =>
    void p.cel(mask, hair, {
      base: baseOf(hair),
      light: without(SHINE, shifted(SHINE, 0, 2)),
    });

const both =
  (mask: Mask, hair: Material): Layer =>
  (p) => {
    for (const side of pair(mask)) p.cel(side, hair, { base: baseOf(hair) });
  };

/** 이마를 덮는 앞머리와 정수리 */
const FRINGE = shape(
  [0, 3],
  [8, 5],
  [12, 11],
  [12, 18],
  [10, 13],
  [5, 15],
  [0, 13],
  [-5, 15],
  [-10, 13],
  [-12, 18],
  [-12, 11],
  [-8, 5],
);
const BOB = shape(
  [0, 3],
  [8, 5],
  [13, 12],
  [13, 23],
  [9, 24],
  [10, 14],
  [4, 15],
  [-4, 15],
  [-10, 14],
  [-9, 24],
  [-13, 23],
  [-13, 12],
  [-8, 5],
);
const CROP = shape(
  [0, 3],
  [8, 4],
  [12, 10],
  [11, 16],
  [9, 11],
  [3, 12],
  [-2, 10],
  [-9, 12],
  [-11, 16],
  [-12, 10],
  [-8, 4],
);
const MESSY = shape(
  [0, 2],
  [3, 4],
  [7, 1],
  [8, 5],
  [13, 5],
  [11, 9],
  [14, 12],
  [11, 17],
  [9, 12],
  [5, 15],
  [1, 12],
  [-4, 15],
  [-9, 12],
  [-11, 17],
  [-14, 12],
  [-11, 9],
  [-13, 5],
  [-8, 5],
  [-5, 1],
  [-3, 4],
);
const BUN = ellipse(CX, 4, 5, 4);
const PIGTAIL = shape([-11, 13], [-15, 15], [-15, 24], [-12, 26], [-11, 20]);
const RINGLET = shape([-9, 10], [-14, 13], [-13, 18], [-15, 22], [-13, 28], [-9, 27], [-10, 20]);
const SIDEBURN = shape([-8, 10], [-12, 12], [-12, 19], [-10, 19], [-9, 14]);

const PIGTAIL_TIES = (p: Parameters<Layer>[0]): void =>
  stampMirrored(p, ['hh', 'hh'], { apart: 11, top: 12 }, MINI_COLORS);
const STRAW_HAT: Layer = (p) => {
  p.cel(shape([0, 1], [7, 2], [9, 10], [-9, 10], [-7, 2]), 'gold');
  p.fill(box(CX - 7, 7, 14, 2), tone('sage', 2));
  p.cel(ellipse(CX, 11, 15, 3), 'gold');
};
const CROWN: Layer = (p) => {
  p.stamp(
    ['.G...GG...G.', 'GgG.GggG.GgG', 'GggGggggGggG', 'GgggghhggggG', 'GGGGGGGGGGGG'],
    CX - 6,
    0,
    MINI_COLORS,
  );
};

// ── 얼굴 ──

const FACES: Readonly<Record<CustomerMood, Layer>> = {
  calm: (p) => {
    stampMirrored(p, ['K', 'K', 'K'], { apart: 3, top: 16 }, MINI_COLORS);
    stampMirrored(p, ['rr'], { apart: 5, top: 20 }, MINI_COLORS);
    p.stamp(['q..q', '.qq.'], CX - 2, 21, MINI_COLORS);
  },
  upset: (p) => {
    stampMirrored(p, ['KK..', '..KK', '.K..', '.K..', '.K..'], { apart: 1, top: 14 }, MINI_COLORS);
    p.stamp(['.qq.', 'q..q'], CX - 2, 21, MINI_COLORS);
  },
};
const GLASSES: Layer = (p) => {
  const rim = { x: tone('gold', 1) };
  p.stamp(
    ['xxxxx..xxxxx', 'x...xxxx...x', 'x...x..x...x', 'x...x..x...x', '.xxx....xxx.'],
    CX - 6,
    15,
    rim,
  );
};
const MUSTACHE: Layer = (p) => {
  p.stamp(['.xxxxxx.', 'xxx..xxx'], CX - 4, 20, { x: tone('silver', 1) });
};
const SWEAT_DROP = stamped(['.t..', '.tt.', 'tTTt', 'tTTt', '.tt.'], CX + 11, 3);
/** 화난 표시. 원래 크기에서는 얼굴만으로 표정이 잘 안 보여서, 찡그릴 때 왼쪽 위에 붙인다 */
const ANGER_MARK = stamped(['.q.q.', 'qR.Rq', '.....', 'qR.Rq', '.q.q.'], 0, 1);

// ── 손님 ──

/** 아래에 깔리는 것부터 적는다. 'face' 자리에는 표정에 맞는 얼굴이 들어간다 */
const LOOKS: Readonly<Record<CustomerLook, readonly (Layer | 'face')[]>> = {
  bob: [top('sage'), COLLAR, HEAD, hairPiece(BOB, 'choco'), 'face'],
  short: [top('gold'), HEAD, hairPiece(CROP, 'night'), 'face'],
  student: [
    top('cream', 4),
    SAILOR,
    both(PIGTAIL, 'hazel'),
    HEAD,
    hairPiece(FRINGE, 'hazel'),
    PIGTAIL_TIES,
    'face',
  ],
  granny: [
    top('rose'),
    SHAWL,
    hairPiece(BUN, 'silver'),
    HEAD,
    hairPiece(FRINGE, 'silver'),
    'face',
    GLASSES,
  ],
  curly: [
    top('leaf'),
    COLLAR,
    HEAD,
    both(RINGLET, 'caramel'),
    hairPiece(FRINGE, 'caramel'),
    'face',
  ],
  messy: [top('sky', 2), HEAD, hairPiece(MESSY, 'gold'), 'face'],
  bun: [top('lilac'), hairPiece(BUN, 'night'), HEAD, hairPiece(FRINGE, 'night'), 'face'],
  grandpa: [top('caramel', 2), SHIRT_AND_TIE, HEAD, hairPiece(CROP, 'silver'), 'face', MUSTACHE],
  relaxed: [top('cream', 4), STRIPES, HEAD, both(SIDEBURN, 'choco'), 'face', STRAW_HAT],
  hurried: [top('berry'), SHIRT_AND_TIE, HEAD, hairPiece(MESSY, 'choco'), 'face', SWEAT_DROP],
  noble: [
    top('blueberry', 2),
    NOBLE_TRIM,
    HEAD,
    both(RINGLET, 'night'),
    hairPiece(FRINGE, 'night'),
    'face',
    CROWN,
  ],
};

function drawCustomer(look: CustomerLook, mood: CustomerMood): SpriteSource {
  const layers = LOOKS[look].map((layer) => (layer === 'face' ? FACES[mood] : layer));
  if (mood === 'upset') layers.push(ANGER_MARK);
  return drawMini(`customer-${look}-${mood}`, CANVAS, layers);
}

export const CUSTOMERS: readonly SpriteSource[] = CUSTOMER_LOOKS.flatMap((look) =>
  CUSTOMER_MOODS.map((mood) => drawCustomer(look, mood)),
);
