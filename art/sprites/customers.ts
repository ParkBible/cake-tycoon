import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../../src/data/customers.ts';
import { centeredOn } from '../centered.ts';
import { BIG_BUILD, FOLK_BUILD, topOn, type Build } from '../figure.ts';
import { frontArms, hanging } from '../front.ts';
import { MINI_COLORS, drawMini, stamped, type Layer } from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';
import { HEADS, HEAD_CANVAS as CANVAS, NECK, head } from './customerHeads.ts';

// 카운터 너머로 윗몸만 보이는 손님. 말풍선을 보기 전에 누구인지 알 수 있게 머리 모양과 옷 색으로 나눈다.

const CX = CANVAS.centerX;
const { shape, pair } = centeredOn(CX);

// ── 옷 ──

/** 내린 팔까지 입힌 윗옷. 손은 카운터에 가려진다. sleeveLength는 소매가 팔을 덮는 만큼 */
const top =
  (
    material: Material,
    {
      base = 3,
      sleeve = material,
      sleeveBase = base,
      sleeveLength = 0.7,
      build = FOLK_BUILD,
    }: {
      readonly base?: Tone;
      /** 조끼처럼 소매의 색이 몸통과 다를 때만 적는다 */
      readonly sleeve?: Material;
      readonly sleeveBase?: Tone;
      readonly sleeveLength?: number;
      readonly build?: Build;
    } = {},
  ): Layer =>
  (p) => {
    topOn(build, material, base)(p);
    const arms = frontArms(CANVAS, build, hanging(build), {
      sleeve,
      sleeveBase,
      sleeveLength,
    });
    for (const arm of arms) arm(p);
  };
export const COLLAR = stamped(['ccc..ccc', '.cCccCc.'], CX - 4, 26);
/** 조끼 위로 나온 셔츠 깃과 넥타이, 가슴에 단 명찰 */
export const SCHOOL_VEST: Layer = (p) => {
  p.stamp(
    ['cccccccc', 'cccccccc', 'cccbbccc', '.ccbbcc.', '..cbbc..', '...bb...'],
    CX - 4,
    25,
    MINI_COLORS,
  );
  p.stamp(['gg'], CX + 2, 31, MINI_COLORS);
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
/** 풀어 헤친 깃과 굵은 금목걸이 */
export const GOLD_CHAIN: Layer = (p) => {
  p.cel(shape([-4, 25], [4, 25], [0, 31]), 'skin', { base: 2, line: 1 });
  p.stamp(['g......g', 'G......G', '.g....g.', '..GggG..', '...gg...'], CX - 4, 25, MINI_COLORS);
};
/** 지퍼를 끝까지 올린 운동복 */
export const TRACKSUIT: Layer = (p) => {
  p.stamp(['cc..cc', '.cccc.', '..Cc..', '..cC..', '..Cc..', '..cC..'], CX - 3, 25, MINI_COLORS);
};
/** 목 뒤로 젖힌 모자와 끈 */
export const HOOD: Layer = (p) => {
  for (const side of pair(shape([1, 28], [-3, 24.6], [-8, 25], [-8, 28], [-3, 29.4]))) {
    p.cel(side, 'sky', { base: 1, line: 0 });
  }
  p.stamp(['c..c', 'c..c', 'c...'], CX - 2, 28, MINI_COLORS);
};
/** 깃을 세운 흰 양복과 넥타이, 가슴에 단 동그란 배지 */
export const WHITE_SUIT: Layer = (p) => {
  p.stamp(
    ['Cc.bb.cC', '.CcbbcC.', '..CbbC..', '...CC...', '...C....', '...C....'],
    CX - 4,
    26,
    MINI_COLORS,
  );
  p.stamp(['gg', 'Gg'], CX - 6, 30, MINI_COLORS);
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
  student: [top('navy', { base: 2, sleeve: 'cream', sleeveBase: 4 }), SCHOOL_VEST],
  granny: [top('rose'), SHAWL],
  curly: [top('leaf'), COLLAR],
  messy: [top('sky', { base: 2 }), BUTTONS],
  bun: [top('lilac'), COLLAR],
  grandpa: [top('caramel', { base: 2 }), SHIRT_AND_TIE],
  relaxed: [top('cream', { base: 4, sleeveLength: 0.36 }), STRIPES],
  hurried: [top('red', { base: 2 }), SHIRT_AND_TIE],
  noble: [top('blueberry', { base: 2 }), NOBLE_TRIM],
  sanggu: [top('lilac', { base: 2 }), GOLD_CHAIN],
  duchil: [top('night', { base: 2, build: BIG_BUILD }), TRACKSUIT],
  chan: [top('sky', { base: 2 }), HOOD],
};

function drawCustomer(look: CustomerLook, mood: CustomerMood): SpriteSource {
  const { behind, hairline, front, worn, faces } = HEADS[look];
  return drawMini(`customer-${look}-${mood}`, CANVAS, {
    body: [NECK, ...CLOTHES[look], ...behind, head(hairline), ...front, faces[mood], ...worn],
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
