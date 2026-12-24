import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../../src/data/customers.ts';
import { centeredOn } from '../centered.ts';
import { shadeOf } from '../hair.ts';
import { MINI_COLORS, drawMini, stamped, type Layer } from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { FACES, HEADS, HEAD_CANVAS as CANVAS, NECK, head } from './customerHeads.ts';

// 카운터 너머로 윗몸만 보이는 손님. 말풍선을 보기 전에 누구인지 알 수 있게 머리 모양과 옷 색으로 나눈다.

const CX = CANVAS.centerX;
const { shape, symmetric, strand, pair } = centeredOn(CX);

// ── 옷 ──

/** 어깨에서 이어지는 소매가 몸통 앞에 온다. 카운터에 가려지는 아래쪽은 도화지 밖까지 그린다 */
const top =
  (material: Material, base: Tone = 3): Layer =>
  (p) => {
    const body = symmetric([4, 25], [8, 26.6], [9.4, 31], [9.4, 40]);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 2) });
    for (const side of [-1, 1]) {
      const sleeve = strand([7.6 * side, 28.6, 2.6], [9.4 * side, 33, 2.6], [9.4 * side, 40, 2.6]);
      p.cel(sleeve, material, { base, line: 1, shade: shadeOf(sleeve, 1) });
    }
  };
export const COLLAR = stamped(['ccc..ccc', '.cCccCc.'], CX - 4, 26);
export const SAILOR: Layer = (p) => {
  for (const flap of pair(shape([0, 25], [-7, 25], [-6, 30], [-1, 31]))) {
    p.cel(flap, 'navy', { line: 1 });
  }
  p.stamp(['hh.hh', 'hbhbh', '.hbh.', 'h...h'], CX - 2, 29, MINI_COLORS);
};
export const SHAWL: Layer = (p) => {
  for (const side of pair(shape([1, 27], [-5, 24], [-12, 29], [-12, 32], [-6, 32], [1, 34]))) {
    p.cel(side, 'cream', { base: 4, line: 2 });
  }
  p.stamp(['.g.', 'gcg', '.g.'], CX - 1, 28, MINI_COLORS);
};
export const SHIRT_AND_TIE = stamped(
  ['cccqqccc', '.ccRRcc.', '..cRRc..', '...RR...', '...qq...'],
  CX - 4,
  26,
);
export const BUTTONS = stamped(['c', '.', 'c'], CX, 30);
const STRIPES: Layer = (p) => {
  for (const y of [29, 32]) {
    for (let x = -11; x < 11; x++) {
      if (p.get(CX + x, y) === tone('cream', 4)) p.set(CX + x, y, tone('sage', 2));
    }
  }
};
const NOBLE_TRIM: Layer = (p) => {
  p.stamp(['cccccccccc', 'cCccCccCcc', '.cc....cc.'], CX - 5, 26, MINI_COLORS);
  p.stamp(['gg', 'gR', 'GG'], CX - 1, 28, MINI_COLORS);
};

// ── 표시 ──

const SWEAT_DROP = stamped(['.t..', '.tt.', 'tcTt', 'tTTt', '.tt.'], CX + 11, 3);
/** 화난 표시. 원래 크기에서는 얼굴만으로 표정이 잘 안 보여서, 찡그릴 때 왼쪽 위에 붙인다. 분홍 벽지에 묻히지 않게 흰 테를 두른다 */
const ANGER_MARK = stamped(
  ['.ccccc.', 'ccqcqcc', 'cqqcqqc', 'ccccccc', 'cqqcqqc', 'ccqcqcc', '.ccccc.'],
  0,
  0,
);

// ── 손님 ──

/** 목 아래에 입은 것. 아래에 있는 것부터 */
const CLOTHES: Readonly<Record<CustomerLook, readonly Layer[]>> = {
  bob: [top('sage'), COLLAR],
  short: [top('gold'), BUTTONS],
  student: [top('cream', 4), SAILOR],
  granny: [top('rose'), SHAWL],
  curly: [top('leaf'), COLLAR],
  messy: [top('sky', 2), BUTTONS],
  bun: [top('lilac'), COLLAR],
  grandpa: [top('caramel', 2), SHIRT_AND_TIE],
  relaxed: [top('cream', 4), STRIPES],
  hurried: [top('red', 2), SHIRT_AND_TIE],
  noble: [top('blueberry', 2), NOBLE_TRIM],
};

function drawCustomer(look: CustomerLook, mood: CustomerMood): SpriteSource {
  const { behind, hairline, front, worn } = HEADS[look];
  return drawMini(`customer-${look}-${mood}`, CANVAS, {
    body: [NECK, ...CLOTHES[look], ...behind, head(hairline), ...front, FACES[mood], ...worn],
    // 사람이 아니라서 바깥선을 두르지 않는다
    around: [
      ...(look === 'hurried' ? [SWEAT_DROP] : []),
      ...(mood === 'upset' ? [ANGER_MARK] : []),
    ],
  });
}

export const CUSTOMERS: readonly SpriteSource[] = CUSTOMER_LOOKS.flatMap((look) =>
  CUSTOMER_MOODS.map((mood) => drawCustomer(look, mood)),
);
