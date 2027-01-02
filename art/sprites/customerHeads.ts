import type { CustomerLook, CustomerMood } from '../../src/data/customers.ts';
import { centeredOn } from '../centered.ts';
import { domeOf, hairOn, onBothSides, shadeOf, type Hairline } from '../hair.ts';
import { both, box, ellipse, shifted, without, type Mask, type StrandPoint } from '../mask.ts';
import { MINI_COLORS, miniEyes, type Layer, type MiniCanvas } from '../mini.ts';
import { tone, type Material, type Tone } from '../ramps.ts';

// 손님과 골목 사람들이 같이 쓰는 머리. 가게에서 본 얼굴을 골목에서도 알아보게 한 곳에 둔다.

/** 머리가 놓이는 자리. 몸은 이 아래에 저마다 그린다 */
export const HEAD_CANVAS: MiniCanvas = { width: 32, height: 34, centerX: 16, groundY: 34 };
const CX = HEAD_CANVAS.centerX;
const { shape, symmetric, pair, stampMirrored } = centeredOn(CX);
const { comb, drawLock, drawLockPair, drawParting } = hairOn(CX);

// ── 머리 ──

const FACE = symmetric([7, 8], [9, 13], [9, 18.6], [7.4, 22.4], [4, 24.6], [0, 25]);
/** hairline은 앞머리가 끝나는 높이. 그 바로 아래까지 옅은 그늘이 진다 */
export const head =
  (hairline: number): Layer =>
  (p) => {
    p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, HEAD_CANVAS.width, hairline + 1) });
    stampMirrored(p, ['rr'], { apart: 5, top: 21 }, MINI_COLORS);
  };
export const NECK: Layer = (p) => void p.fill(box(CX - 3, 24, 6, 3), tone('skin', 2));

/** 어두운 머리는 바탕도 한 단계 어둡게 칠해야 까맣게 보인다 */
const baseOf = (hair: Material): Tone => (hair === 'night' || hair === 'navy' ? 2 : 3);
const DOME = ellipse(CX, 15, 10, 9.6);
const SHINE = without(DOME, shifted(DOME, 0, 1.6));

type Tips = readonly (readonly [number, number])[];
/** 정수리를 덮고 이마로 내려온 머리. 끝마다 결을 하나씩 그어 가닥을 나눈다 */
const cap =
  (mask: Mask, hair: Material, tips: Tips, base = baseOf(hair)): Layer =>
  (p) => {
    p.cel(mask, hair, { base, line: 1, shade: shadeOf(mask, 1) });
    p.tint(both(mask, SHINE), 1);
    for (const [x, y] of tips) drawParting(p, hair, [x, y], [x, y - 3], [x * 0.8, y - 7]);
  };
const locks =
  (points: readonly StrandPoint[], hair: Material, base = baseOf(hair)): Layer =>
  (p) =>
    drawLockPair(p, points, { hair, base, shadeWidth: 1 });

/** 여자 손님의 앞머리에 얹는 가는 결. falling은 어깨로 내려온 머리의 결 */
const fineHair =
  (hair: Material, ...falling: readonly Hairline[]): Layer =>
  (p) => {
    const bangs = domeOf([0, 4], 15);
    comb(p, hair, {
      dark: bangs([-9, 5], 0.55),
      light: [...bangs([-6, 0, 8], 0.5, 0.85), ...onBothSides(...falling)],
    });
  };
/** 이마를 드러내고 위로 빗어 올린 결 */
const COMBED_BACK: Layer = (p) => {
  const swept = domeOf([0, 2], 12);
  comb(p, 'silver', { dark: swept([-10, -7, -3, 4, 8, 10], 0.3), light: swept([-5, 6], 0.3) });
};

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
    comb(p, hair, {
      light: [
        [
          [-3, 3],
          [0, 5],
          [1, 7],
        ],
      ],
    });
  };
const PIGTAIL: readonly StrandPoint[] = [
  [11, 14, 2],
  [13, 18, 2.4],
  [12.6, 23, 2.2],
  [14, 27, 0.6],
];
const PIGTAIL_LINE: Hairline = [
  [13, 18],
  [13, 24],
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
const WAVE_LINE: Hairline = [
  [11, 15],
  [10.4, 21],
  [11.4, 26],
  [11.4, 31],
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

// ── 양아치 셋의 머리 ──

/** 앞으로 부풀려 넘긴 머리. 오른쪽을 보고 설 때 이마 앞으로 튀어나온다 */
const POMPADOUR = shape(
  [-2, 2],
  [5, 0],
  [11, 1],
  [15, 5],
  [14, 9.4],
  [9.4, 11.4],
  [3, 11],
  [-4, 11.6],
  [-8.8, 12.6],
  [-9.6, 18],
  [-11.4, 14],
  [-10.6, 7],
);
const SLICKED: Layer = (p) => {
  p.cel(POMPADOUR, 'red', { base: 2, line: 0, shade: shadeOf(POMPADOUR, 1.6) });
  // 기름을 발라 넘긴 결
  p.stroke(tone('red', 3), [CX - 6, 6], [CX + 1, 3], [CX + 9, 3]);
  p.stroke(tone('red', 1), [CX - 8, 9], [CX - 1, 6], [CX + 9, 7]);
  p.stroke(tone('red', 1), [CX - 3, 10], [CX + 3, 8], [CX + 11, 9]);
  p.set(CX + 6, 2, tone('red', 4)).set(CX + 7, 2, tone('red', 4));
};
/** 짧게 민 머리. 까끌까끌한 결을 점으로 찍는다 */
const BUZZ = symmetric([4, 3.6], [8.4, 6], [10.4, 11], [10, 15.4], [8.8, 11.6], [5, 9.8], [0, 9.4]);
const SHAVED: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 10, 18, 2, 2.6))) p.cel(ear, 'skin', { line: 1 });
  p.cel(BUZZ, 'night', { base: 3, line: 1, shade: shadeOf(BUZZ, 1.4) });
  for (const [x, y] of [
    [-5, 6],
    [-2, 7],
    [1, 5],
    [4, 7],
    [-7, 9],
    [7, 9],
    [-1, 9],
  ] as const) {
    p.set(CX + x, y, tone('night', 1));
  }
};
/** 거꾸로 쓴 모자. 챙이 뒤통수 쪽으로 나온다 */
const BACKWARD_CAP: Layer = (p) => {
  for (const x of [-7, -2.6, 2, 6.4]) {
    drawLock(
      p,
      [
        [x, 9, 2.4],
        [x + 1, 13, 1.6],
        [x + 2.4, 16, 0.5],
      ],
      { hair: 'choco', shadeWidth: 1 },
    );
  }
  const brim = shape([-9, 10], [-14, 11], [-15.4, 13.4], [-12, 14.4], [-8, 13]);
  p.cel(brim, 'berry', { base: 1, line: 0 });
  const dome = shape(
    [0, 1.6],
    [7, 2.8],
    [11, 7.4],
    [11.6, 11.6],
    [0, 12.4],
    [-11.6, 11.6],
    [-11, 7.4],
    [-7, 2.8],
  );
  p.cel(dome, 'berry', { base: 3, line: 0, shade: shadeOf(dome, 1.8) });
  p.fill(both(dome, box(0, 10, HEAD_CANVAS.width, 2)), tone('berry', 2));
  p.stroke(tone('berry', 2), [CX, 2], [CX + 1, 6], [CX + 1, 9]);
  p.stamp(['cc', 'cc'], CX + 5, 5, MINI_COLORS);
};

// ── 한결의 머리 ──

/** 가르마에서 한쪽으로 매끈하게 넘긴 머리 */
const PARTED = shape(
  [1, 3],
  [6, 3.4],
  [10.4, 7],
  [11.4, 13],
  [9.8, 19],
  [8.8, 12],
  [5, 8.6],
  [2, 12],
  [-3, 14.6],
  [-8, 15.4],
  [-9.6, 19.4],
  [-11.4, 13],
  [-10.4, 7],
  [-6, 3.6],
);
const PARTED_TIPS: Tips = [
  [-6, 14],
  [-1, 12],
];

// ── 얼굴 ──

const OPEN_EYES = miniEyes(HEAD_CANVAS, {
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
/** 눈꼬리를 치켜올린 매서운 눈 */
const SHARP_EYES = miniEyes(HEAD_CANVAS, {
  rows: ['KK..', 'KKKK', '.KPK', '.mm.'],
  apart: 2,
  top: 16,
  shine: { left: -4, right: 4, y: 2 },
});
/** 졸린 듯 반쯤 감은 눈 */
const SLEEPY_EYES: Layer = (p) => {
  stampMirrored(p, ['KKKK', '.PP.'], { apart: 3, top: 18 }, MINI_COLORS);
};
/** 초승달처럼 감고 웃는 눈 */
const CRESCENT_EYES: Layer = (p) => {
  stampMirrored(p, ['.KK.', 'K..K'], { apart: 3, top: 18 }, MINI_COLORS);
};
/** 볼에 엇갈려 붙인 반창고 */
const PLASTER: Layer = (p) => void p.stamp(['G.g', '.g.', 'g.G'], CX - 7, 20, MINI_COLORS);
const GANG_FACES = {
  sanggu: {
    calm: (p) => {
      SHARP_EYES(p);
      // 한쪽만 올라간 입꼬리와 볼에 붙인 반창고
      p.stamp(['...q', 'qqq.'], CX - 1, 21, MINI_COLORS);
      PLASTER(p);
    },
    upset: (p) => {
      OPEN_EYES(p);
      p.stamp(['.qq.', 'qRRq', '.qq.'], CX - 2, 21, MINI_COLORS);
      PLASTER(p);
    },
  },
  duchil: {
    calm: (p) => {
      SLEEPY_EYES(p);
      stampMirrored(p, ['KKKK', 'KKK.'], { apart: 2, top: 14 }, MINI_COLORS);
      p.stamp(['qqqq'], CX - 2, 22, MINI_COLORS);
    },
    upset: (p) => {
      SLEEPY_EYES(p);
      stampMirrored(p, ['.KKK', 'KKK.'], { apart: 2, top: 13 }, MINI_COLORS);
      p.stamp(['.qqqq.', 'q.tt.q'], CX - 3, 21, MINI_COLORS);
    },
  },
  chan: {
    calm: (p) => {
      SHARP_EYES(p);
      // 이를 드러내고 웃는다
      p.stamp(['qqqqq', '.qcq.'], CX - 2, 21, MINI_COLORS);
    },
    upset: (p) => {
      OPEN_EYES(p);
      p.stamp(['q.q.q', '.q.q.'], CX - 2, 21, MINI_COLORS);
    },
  },
} as const satisfies Readonly<Record<string, Readonly<Record<CustomerMood, Layer>>>>;

/** 늘 웃고 있다. 눈을 뜨는 것은 큰 그림에서만 보인다 */
const SMILE: Layer = (p) => {
  CRESCENT_EYES(p);
  p.stamp(['q...q', '.qqq.'], CX - 2, 21, MINI_COLORS);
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

// ── 사람마다 다른 머리 ──

export interface Head {
  /** 얼굴 뒤에 깔리는 머리카락 */
  readonly behind: readonly Layer[];
  readonly hairline: number;
  /** 얼굴 앞에 얹는 머리카락과 모자 */
  readonly front: readonly Layer[];
  /** 눈과 입 위에 얹는 것 */
  readonly worn: readonly Layer[];
  readonly faces: Readonly<Record<CustomerMood, Layer>>;
}

const PLAIN = { behind: [], hairline: 15, worn: [], faces: FACES } as const;

/** 손님으로는 오지 않는 사람까지 */
export type HeadId = CustomerLook | 'hangyeol';

export const HEADS: Readonly<Record<HeadId, Head>> = {
  bob: { ...PLAIN, hairline: 16, front: [cap(BOB, 'choco', BOB_TIPS), fineHair('choco')] },
  short: { ...PLAIN, hairline: 12, front: [cap(CROP, 'night', CROP_TIPS)] },
  student: {
    ...PLAIN,
    // 새미의 밝은 갈색과도, 단발 손님의 갈색과도 다르게 한 단계 짙게 칠한다
    behind: [locks(PIGTAIL, 'choco', 2)],
    front: [cap(FRINGE, 'choco', FRINGE_TIPS, 2), fineHair('choco', PIGTAIL_LINE), PIGTAIL_TIES],
  },
  granny: {
    ...PLAIN,
    behind: [bun('silver')],
    hairline: 11,
    front: [cap(SWEPT, 'silver', SWEPT_TIPS), COMBED_BACK],
    worn: [GLASSES],
  },
  curly: {
    ...PLAIN,
    behind: [locks(WAVES, 'caramel')],
    front: [cap(FRINGE, 'caramel', FRINGE_TIPS), fineHair('caramel', WAVE_LINE)],
  },
  messy: { ...PLAIN, front: [messy('gold')] },
  bun: {
    ...PLAIN,
    behind: [bun('night')],
    front: [cap(FRINGE, 'night', FRINGE_TIPS), fineHair('night')],
  },
  grandpa: {
    ...PLAIN,
    hairline: 11,
    front: [cap(SWEPT, 'silver', SWEPT_TIPS), WHITE_BROWS],
    worn: [MUSTACHE],
  },
  relaxed: { ...PLAIN, hairline: 13, front: [locks(SIDEBURN, 'choco'), STRAW_HAT] },
  hurried: { ...PLAIN, front: [messy('choco')] },
  noble: {
    ...PLAIN,
    behind: [locks(LONG_WAVES, 'night')],
    front: [cap(FRINGE, 'night', FRINGE_TIPS), fineHair('night', WAVE_LINE), CROWN],
  },
  sanggu: { ...PLAIN, hairline: 12, front: [SLICKED], faces: GANG_FACES.sanggu },
  duchil: { ...PLAIN, hairline: 11, front: [SHAVED], faces: GANG_FACES.duchil },
  chan: { ...PLAIN, hairline: 14, front: [BACKWARD_CAP], faces: GANG_FACES.chan },
  hangyeol: {
    ...PLAIN,
    hairline: 12,
    front: [cap(PARTED, 'navy', PARTED_TIPS)],
    faces: { calm: SMILE, upset: SMILE },
  },
};
