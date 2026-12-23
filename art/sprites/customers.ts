import {
  CUSTOMER_LOOKS,
  CUSTOMER_MOODS,
  type CustomerLook,
  type CustomerMood,
} from '../../src/data/customers.ts';
import { centeredOn } from '../centered.ts';
import { hairOn, shadeOf } from '../hair.ts';
import { both, box, ellipse, shifted, without, type Mask, type StrandPoint } from '../mask.ts';
import { MINI_COLORS, drawMini, miniEyes, stamped, type Layer, type MiniCanvas } from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 카운터 너머로 윗몸만 보이는 손님. 말풍선을 보기 전에 누구인지 알 수 있게 머리 모양과 옷 색으로 나눈다.

const CANVAS: MiniCanvas = { width: 32, height: 34, centerX: 16, groundY: 34 };
const CX = CANVAS.centerX;
const { shape, symmetric, strand, pair, stampMirrored } = centeredOn(CX);
const { drawLock, drawLockPair, drawParting } = hairOn(CX);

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
const COLLAR = stamped(['ccc..ccc', '.cCccCc.'], CX - 4, 26);
const SAILOR: Layer = (p) => {
  for (const flap of pair(shape([0, 25], [-7, 25], [-6, 30], [-1, 31]))) {
    p.cel(flap, 'navy', { line: 1 });
  }
  p.stamp(['hh.hh', 'hbhbh', '.hbh.', 'h...h'], CX - 2, 29, MINI_COLORS);
};
const SHAWL: Layer = (p) => {
  for (const side of pair(shape([1, 27], [-5, 24], [-12, 29], [-12, 32], [-6, 32], [1, 34]))) {
    p.cel(side, 'cream', { base: 4, line: 2 });
  }
  p.stamp(['.g.', 'gcg', '.g.'], CX - 1, 28, MINI_COLORS);
};
const SHIRT_AND_TIE = stamped(
  ['cccqqccc', '.ccRRcc.', '..cRRc..', '...RR...', '...qq...'],
  CX - 4,
  26,
);
const BUTTONS = stamped(['c', '.', 'c'], CX, 30);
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

// ── 머리 ──

const FACE = symmetric([7, 8], [9, 13], [9, 18.6], [7.4, 22.4], [4, 24.6], [0, 25]);
/** hairline은 앞머리가 끝나는 높이. 그 바로 아래까지 옅은 그늘이 진다 */
const head =
  (hairline: number): Layer =>
  (p) => {
    p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, CANVAS.width, hairline + 1) });
    stampMirrored(p, ['rr'], { apart: 5, top: 21 }, MINI_COLORS);
  };
const NECK: Layer = (p) => void p.fill(box(CX - 3, 24, 6, 3), tone('skin', 2));

/** 어두운 머리는 바탕도 한 단계 어둡게 칠해야 까맣게 보인다 */
const baseOf = (hair: Material): Tone => (hair === 'night' ? 2 : 3);
const DOME = ellipse(CX, 15, 10, 9.6);
const SHINE = without(DOME, shifted(DOME, 0, 1.6));

type Tips = readonly (readonly [number, number])[];
/** 정수리를 덮고 이마로 내려온 머리. 끝마다 결을 하나씩 그어 가닥을 나눈다 */
const cap =
  (mask: Mask, hair: Material, tips: Tips): Layer =>
  (p) => {
    p.cel(mask, hair, { base: baseOf(hair), line: 1, shade: shadeOf(mask, 1) });
    p.tint(both(mask, SHINE), 1);
    for (const [x, y] of tips) drawParting(p, hair, [x, y], [x, y - 3], [x * 0.8, y - 7]);
  };
const locks =
  (points: readonly StrandPoint[], hair: Material): Layer =>
  (p) =>
    drawLockPair(p, points, { hair, base: baseOf(hair), shadeWidth: 1 });

const FRINGE = shape(
  [0, 3],
  [6, 4],
  [10, 7.6],
  [11.6, 13],
  [11, 19],
  [9.4, 17],
  [8.8, 13.4],
  [6.6, 16],
  [4, 15.6],
  [2, 14],
  [-1, 16.6],
  [-3, 14],
  [-6, 16.4],
  [-8.8, 13.4],
  [-9.4, 17],
  [-11, 19],
  [-11.6, 13],
  [-10, 7.6],
  [-6, 4],
);
const FRINGE_TIPS: Tips = [
  [-3, 13],
  [2, 13],
  [7, 14],
];
const BOB = shape(
  [0, 3],
  [6, 4],
  [10.6, 8],
  [12, 15],
  [11.8, 23],
  [9.4, 25],
  [9, 20],
  [8.8, 14.6],
  [6, 16.4],
  [3, 15.4],
  [0, 17],
  [-3, 15.4],
  [-6, 16.4],
  [-8.8, 14.6],
  [-9, 20],
  [-9.4, 25],
  [-11.8, 23],
  [-12, 15],
  [-10.6, 8],
  [-6, 4],
);
const BOB_TIPS: Tips = [
  [-3, 14],
  [3, 14],
  [-10, 22],
  [10, 22],
];
const CROP = shape(
  [0, 3],
  [6, 3.4],
  [10, 7],
  [11, 13],
  [9.6, 17],
  [8.8, 12],
  [5, 13.4],
  [0, 11],
  [-4, 13.6],
  [-8.8, 11.6],
  [-9.6, 17],
  [-11, 13],
  [-10, 7],
  [-6, 3.6],
);
const CROP_TIPS: Tips = [
  [-2, 11],
  [4, 12],
];
const SWEPT = shape(
  [0, 3],
  [6, 3.4],
  [10, 7],
  [11, 13],
  [9.6, 17],
  [8.8, 11.6],
  [4, 10],
  [-2, 9.6],
  [-8.6, 12],
  [-9.6, 17],
  [-11, 13],
  [-10, 7],
  [-6, 3.6],
);
const SWEPT_TIPS: Tips = [
  [0, 9],
  [6, 10],
];

const MESSY_SPIKES: readonly (readonly StrandPoint[])[] = [
  [
    [-8, 10, 3],
    [-11.6, 8, 2],
    [-13.4, 6, 0.8],
  ],
  [
    [8, 10, 3],
    [12, 9, 1.8],
    [14, 7, 0.6],
  ],
  [
    [-8, 14, 3],
    [-12, 15, 1.6],
    [-14, 14, 0.6],
  ],
  [
    [8, 14, 3],
    [12, 16, 1.6],
    [14, 16, 0.6],
  ],
  [
    [-4, 8, 4],
    [-6, 4.6, 2.4],
    [-7.6, 2.6, 0.8],
  ],
  [
    [5, 8, 4],
    [7, 4, 2.2],
    [10, 2.4, 0.6],
  ],
  [
    [0, 7, 4],
    [1, 3.4, 2.2],
    [3, 1, 0.6],
  ],
];
const messy =
  (hair: Material): Layer =>
  (p) => {
    for (const points of MESSY_SPIKES) drawLock(p, points, { hair, shadeWidth: 1 });
    cap(FRINGE, hair, FRINGE_TIPS)(p);
    // 정수리의 바깥선을 지워 삐친 가닥과 한 덩어리로 잇는다
    p.fill(ellipse(CX, 7.6, 7.6, 3), tone(hair, 3));
  };

const BUN_MASK = ellipse(CX, 4, 5, 4);
const bun =
  (hair: Material): Layer =>
  (p) => {
    p.cel(BUN_MASK, hair, { base: baseOf(hair), line: 1, shade: shadeOf(BUN_MASK) });
    p.stroke(tone(hair, 1), [CX - 2, 2], [CX + 1, 3], [CX + 2, 6]);
  };
const PIGTAIL: readonly StrandPoint[] = [
  [11, 14, 2],
  [13, 18, 2.4],
  [12.6, 23, 2.2],
  [14, 27, 0.6],
];
const PIGTAIL_TIES: Layer = (p) => {
  stampMirrored(p, ['h.h', '.b.', 'h.h'], { apart: 10, top: 12 }, MINI_COLORS);
};
/** 물결치며 어깨까지 내려오는 머리 */
const WAVES: readonly StrandPoint[] = [
  [9.6, 11, 2.4],
  [11.4, 16, 2.6],
  [10.4, 21, 2.6],
  [12, 26, 2.4],
  [10.4, 29.6, 0.8],
];
const LONG_WAVES: readonly StrandPoint[] = [
  [9.6, 11, 2.4],
  [11.4, 17, 2.8],
  [10.6, 23, 2.8],
  [12.4, 29, 2.6],
  [11, 34, 2],
];
const SIDEBURN: readonly StrandPoint[] = [
  [9, 11, 2],
  [10, 16, 1.8],
  [9.6, 20, 0.6],
];

const STRAW_HAT: Layer = (p) => {
  p.cel(shape([0, 1], [6.6, 2], [8.6, 10], [-8.6, 10], [-6.6, 2]), 'gold', {
    line: 1,
    shade: box(CX + 4, 0, 6, 12),
  });
  p.fill(box(CX - 8, 7, 16, 2), tone('sage', 2));
  const brim = ellipse(CX, 11, 15, 3);
  p.cel(brim, 'gold', { line: 1, shade: shadeOf(brim, 1) });
  // 짚으로 엮은 결
  for (const x of [-11, -7, -3, 1, 5, 9]) p.fill(box(CX + x, 11, 2, 1), tone('gold', 2));
  for (const [x, y] of [
    [-4, 4],
    [0, 3],
    [3, 5],
    [-1, 6],
  ] as const)
    p.set(CX + x, y, tone('gold', 2));
};
const CROWN: Layer = (p) => {
  p.stamp(
    ['.g...cg...g.', 'GgG.gRRg.GgG', 'ggGgggggggGg', 'gRggghhgggRG', 'GGGGGGGGGGGG'],
    CX - 6,
    0,
    MINI_COLORS,
  );
};

// ── 얼굴 ──

const OPEN_EYES = miniEyes(CANVAS, {
  rows: ['KKK', 'KPK', 'KPK', '.m.'],
  apart: 3,
  top: 17,
  shine: { left: -6, right: 3, y: 1 },
});
/** 앞머리에 묻히지 않게 머리카락보다 나중에 얹는다 */
const FACES: Readonly<Record<CustomerMood, Layer>> = {
  calm: (p) => {
    OPEN_EYES(p);
    p.stamp(['q..q', '.qq.'], CX - 2, 21, MINI_COLORS);
  },
  upset: (p) => {
    OPEN_EYES(p);
    stampMirrored(p, ['KK..', '.KKK'], { apart: 1, top: 15 }, MINI_COLORS);
    p.stamp(['.qq.', 'q..q'], CX - 2, 21, MINI_COLORS);
  },
};
const GLASSES: Layer = (p) => {
  const rim = { x: tone('gold', 1) };
  p.stamp(
    ['.xxx....xxx.', 'x...xxxx...x', 'x...x..x...x', 'x...x..x...x', '.xxx....xxx.'],
    CX - 6,
    15,
    rim,
  );
};
const MUSTACHE: Layer = (p) => {
  p.stamp(['.xxxxxx.', 'xXx..xXx'], CX - 4, 20, { x: tone('silver', 1), X: tone('silver', 2) });
};
const WHITE_BROWS: Layer = (p) => {
  stampMirrored(p, ['.xx', 'xx.'], { apart: 3, top: 13 }, { x: tone('silver', 1) });
};
const SWEAT_DROP = stamped(['.t..', '.tt.', 'tcTt', 'tTTt', '.tt.'], CX + 11, 3);
/** 화난 표시. 원래 크기에서는 얼굴만으로 표정이 잘 안 보여서, 찡그릴 때 왼쪽 위에 붙인다. 분홍 벽지에 묻히지 않게 흰 테를 두른다 */
const ANGER_MARK = stamped(
  ['.ccccc.', 'ccqcqcc', 'cqqcqqc', 'ccccccc', 'cqqcqqc', 'ccqcqcc', '.ccccc.'],
  0,
  0,
);

// ── 손님 ──

interface Look {
  /** 얼굴 뒤에 깔리는 것 */
  readonly behind: readonly Layer[];
  readonly hairline: number;
  /** 얼굴 앞에 얹는 머리카락과 모자 */
  readonly front: readonly Layer[];
  /** 눈과 입 위에 얹는 것 */
  readonly worn?: readonly Layer[];
  /** 사람이 아니라서 바깥선을 두르지 않는 것 */
  readonly around?: readonly Layer[];
}

const LOOKS: Readonly<Record<CustomerLook, Look>> = {
  bob: { behind: [NECK, top('sage'), COLLAR], hairline: 16, front: [cap(BOB, 'choco', BOB_TIPS)] },
  short: {
    behind: [NECK, top('gold'), BUTTONS],
    hairline: 12,
    front: [cap(CROP, 'night', CROP_TIPS)],
  },
  student: {
    behind: [NECK, top('cream', 4), SAILOR, locks(PIGTAIL, 'hazel')],
    hairline: 15,
    front: [cap(FRINGE, 'hazel', FRINGE_TIPS), PIGTAIL_TIES],
  },
  granny: {
    behind: [NECK, top('rose'), SHAWL, bun('silver')],
    hairline: 11,
    front: [cap(SWEPT, 'silver', SWEPT_TIPS)],
    worn: [GLASSES],
  },
  curly: {
    behind: [NECK, top('leaf'), COLLAR, locks(WAVES, 'caramel')],
    hairline: 15,
    front: [cap(FRINGE, 'caramel', FRINGE_TIPS)],
  },
  messy: { behind: [NECK, top('sky', 2), BUTTONS], hairline: 15, front: [messy('gold')] },
  bun: {
    behind: [NECK, top('lilac'), COLLAR, bun('night')],
    hairline: 15,
    front: [cap(FRINGE, 'night', FRINGE_TIPS)],
  },
  grandpa: {
    behind: [NECK, top('caramel', 2), SHIRT_AND_TIE],
    hairline: 11,
    front: [cap(SWEPT, 'silver', SWEPT_TIPS), WHITE_BROWS],
    worn: [MUSTACHE],
  },
  relaxed: {
    behind: [NECK, top('cream', 4), STRIPES],
    hairline: 13,
    front: [locks(SIDEBURN, 'choco'), STRAW_HAT],
  },
  hurried: {
    behind: [NECK, top('red', 2), SHIRT_AND_TIE],
    hairline: 15,
    front: [messy('choco')],
    around: [SWEAT_DROP],
  },
  noble: {
    behind: [NECK, top('blueberry', 2), NOBLE_TRIM, locks(LONG_WAVES, 'night')],
    hairline: 15,
    front: [cap(FRINGE, 'night', FRINGE_TIPS), CROWN],
  },
};

function drawCustomer(look: CustomerLook, mood: CustomerMood): SpriteSource {
  const { behind, hairline, front, worn = [], around = [] } = LOOKS[look];
  const isUpset = mood === 'upset';
  return drawMini(`customer-${look}-${mood}`, CANVAS, {
    body: [...behind, head(hairline), ...front, FACES[mood], ...worn],
    around: [...around, ...(isUpset ? [ANGER_MARK] : [])],
  });
}

export const CUSTOMERS: readonly SpriteSource[] = CUSTOMER_LOOKS.flatMap((look) =>
  CUSTOMER_MOODS.map((mood) => drawCustomer(look, mood)),
);
