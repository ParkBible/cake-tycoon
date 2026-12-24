import type { Rect } from '../../../src/ui/rect.ts';
import { box, ellipse } from '../../mask.ts';
import { SMALL_CROWN, SMALL_HEART } from '../../motifs.ts';
import { Painter } from '../../painter.ts';
import { tone } from '../../ramps.ts';
import { SCENE_COLORS, castShadow, drawCurtain } from '../../scenery.ts';
import { mirrorRows, type SpriteSource } from '../../sprite.ts';

// 창가 자리에 놓는 것. 1판의 가게에는 처음부터 다 놓여 있고(shopInside.ts),
// 2판에서는 낡은 탁자와 의자에서 시작해 저녁마다 하나씩 산다 (src/data/alley/windowSeat.ts).
// 2판에서 놓이는 자리는 src/scenes/windowSeat.ts가 정한다

/** 왼쪽은 말하는 사람의 큰 그림이 서는 자리라, 창가 자리를 그 오른쪽에 둔다 */
export const WINDOW: Rect = { left: 78, top: 24, width: 80, height: 48 };

// ── 의자 ──

/**
 * 하트 모양 등받이만 탁자 위로 보인다.
 * 옮기면 src/scenes/story/stageLayout.ts의 window-seat도 같이 옮긴다
 */
export const HEART_CHAIR_BACK = mirrorRows([
  '....BBBBBB......',
  '..BBgyyyyGBB....',
  '.BgyoPPPPoGGBB..',
  'BgyoPpppppPoGGBB',
  'BgoPpwppppppPoGG',
  'BgoPpwpppppppPPo',
  'BgoPpppppppppppP',
  'BgoPppppppopppPp',
  'BgoPpppppppppppp',
  '.BgoPppppppppppp',
  '.BgoPPpppppppopp',
  '..BgoPpppppppppp',
  '..BgoPPppppppppp',
  '...BgoPPpppppppp',
  '....BgoPPppppppp',
  '.....BGgoPPppppp',
  '......BGgoPPPppp',
  '......BGgoPPPPpp',
  '......BGgoPPPPPp',
  '......BGgoPPPPPp',
]);

function drawHeartChair(): SpriteSource {
  const p = new Painter(HEART_CHAIR_BACK[0]?.length ?? 0, HEART_CHAIR_BACK.length);
  return p.stamp(HEART_CHAIR_BACK, 0, 0, SCENE_COLORS).toSprite('seat-chair');
}

const OLD_CHAIR = { width: 20, height: 42, seatTop: 22 } as const;

/** 가게를 얻을 때부터 있던 나무 의자. 탁자 다리 사이로 의자 다리도 보인다 */
function drawOldChair(): SpriteSource {
  const { width, height, seatTop } = OLD_CHAIR;
  const p = new Painter(width, height);
  for (const x of [1, width - 4]) {
    p.rect(x, 1, 3, height - 1, tone('hazel', 1))
      .rect(x, 1, 1, height - 1, tone('hazel', 2))
      .rect(x + 2, 1, 1, height - 1, tone('hazel', 0))
      .rect(x, 0, 3, 1, tone('hazel', 0));
  }
  for (const y of [3, 10]) {
    p.rect(4, y, width - 8, 4, tone('hazel', 2))
      .rect(4, y, width - 8, 1, tone('hazel', 3))
      .rect(4, y + 3, width - 8, 1, tone('hazel', 0));
  }
  p.rect(0, seatTop, width, 4, tone('hazel', 2))
    .rect(0, seatTop, width, 1, tone('hazel', 3))
    .rect(0, seatTop + 3, width, 1, tone('hazel', 0));
  return p.toSprite('seat-old-chair');
}

// ── 탁자 ──

const TABLE = { height: 36, topHeight: 8 } as const;
const TABLE_LACE = ['ccccccc', 'cocococ', '.ccccc.', '..dcd..'];

/** 레이스를 덮은 탁자. 바닥까지 내려오는 식탁보가 뒤에 앉은 사람의 다리를 가린다 */
export function drawLaceTable(name: string, width: number): SpriteSource {
  const { height, topHeight } = TABLE;
  const p = new Painter(width, height);
  const cloth = box(3, topHeight - 1, width - 6, height - topHeight + 1);
  p.cel(cloth, 'rose', { line: 0 });
  // 천이 접힌 자리. 위에서 아래로 갈수록 벌어진다
  for (let x = 10; x < width - 6; x += 11) {
    p.stroke(tone('rose', 2), [x, topHeight + 4], [x - 1, height - 4])
      .stroke(tone('rose', 2), [x + 1, topHeight + 8], [x + 1, height - 4])
      .stroke(tone('rose', 4), [x + 4, topHeight + 5], [x + 4, height - 4]);
  }
  p.tint(box(width - 13, topHeight, 9, height - topHeight - 1), -1);
  for (let x = 4; x < width - 4; x += 4) {
    p.rect(x, height - 4, 3, 2, tone('cream', 4)).set(x + 3, height - 4, tone('cream', 4));
  }
  p.rect(4, height - 5, width - 8, 1, tone('cream', 4));

  // 둥근 상판에 덮은 흰 레이스
  p.cel(box(0, 0, width, topHeight, 4), 'cream', {
    base: 4,
    line: 1,
    shade: box(0, topHeight - 3, width, 2),
  });
  for (let x = 2; x + 7 <= width - 1; x += 7) {
    p.stamp(TABLE_LACE, x, topHeight - 1, {
      c: tone('cream', 4),
      d: tone('cream', 2),
      o: tone('rose', 2),
    });
  }
  return p.toSprite(name);
}

const OLD_TABLE = { width: 58, height: 36, topHeight: 6 } as const;

/** 삐걱거리는 나무 탁자. 짧은 오른쪽 다리 밑에 접은 종이를 괴었다 */
function drawOldTable(): SpriteSource {
  const { width, height, topHeight } = OLD_TABLE;
  const p = new Painter(width, height);
  for (const [x, bottom] of [
    [5, height],
    [width - 9, height - 2],
  ] as const) {
    p.rect(x, topHeight, 4, bottom - topHeight, tone('hazel', 1))
      .rect(x, topHeight, 1, bottom - topHeight, tone('hazel', 2))
      .rect(x + 3, topHeight, 1, bottom - topHeight, tone('hazel', 0));
  }
  p.rect(width - 11, height - 2, 8, 2, tone('cream', 3)).rect(
    width - 11,
    height - 1,
    8,
    1,
    tone('cream', 1),
  );
  p.rect(9, topHeight, width - 18, 5, tone('hazel', 1))
    .rect(9, topHeight, width - 18, 2, tone('hazel', 0))
    .rect(9, topHeight + 4, width - 18, 1, tone('hazel', 0));
  p.cel(box(0, 0, width, topHeight, 1), 'hazel', { base: 3, line: 0 });
  p.rect(2, 1, width - 4, 1, tone('hazel', 4));
  // 나뭇결과 긁힌 자국
  p.rect(8, 3, 11, 1, tone('hazel', 2))
    .rect(27, 3, 6, 1, tone('hazel', 2))
    .rect(39, 3, 12, 1, tone('hazel', 2))
    .set(23, 2, tone('hazel', 1))
    .set(24, 3, tone('hazel', 1));
  return p.toSprite('seat-old-table');
}

/** "예약"이라고 적어 탁자에 세워 둔 종이 */
const RESERVED_CARD = [
  '..BBBBBBBBB..',
  '..BcrcrcccB..',
  '.BcrrrrrckkB.',
  '.BccrrrccccB.',
  '.BcccrcckkkB.',
  'BcccccccccccB',
  'BdddddddddddB',
  'BBBBBBBBBBBBB',
];

const drawReservedCard = (): SpriteSource =>
  new Painter(13, 8)
    .stamp(RESERVED_CARD, 0, 0, { ...SCENE_COLORS, B: tone('cream', 0) })
    .toSprite('seat-card');

// ── 커튼 ──

/** 금색 끈으로 묶은 긴 커튼. 창 바깥쪽에 걸린다 */
const CURTAIN = {
  widths: [
    ...Array<number>(9).fill(18),
    ...[17, 17, 17, 16, 16, 15, 15, 14, 13, 13, 12, 11, 10, 9],
    ...[8, 8, 8, 8, 9, 10, 11, 12, 12, 13, 13],
    ...Array<number>(12).fill(14),
  ],
  folds: [3, 4, 3, 3, 2, 1, 3, 4, 3, 2, 1, 3, 4, 3, 2, 1, 2, 1],
  tie: { top: 23, height: 3, material: 'gold' },
  material: 'rose',
} as const;
const ROD = { left: WINDOW.left - 18, top: 17, width: WINDOW.width + 36, height: 2 } as const;

/** 창 양옆의 커튼과 그것을 건 금색 봉 */
export function drawCurtains(p: Painter): void {
  const { left, width } = WINDOW;
  const curtainTop = ROD.top + 1;
  const hemTop = curtainTop + CURTAIN.widths.length;
  drawCurtain(p, { ...CURTAIN, outerX: left - 14, top: curtainTop }, 'left');
  drawCurtain(p, { ...CURTAIN, outerX: left + width + 13, top: curtainTop }, 'right');
  // 커튼 끝의 흰 단
  for (const hemLeft of [left - 14, left + width]) {
    p.rect(hemLeft, hemTop, 14, 2, tone('cream', 4));
  }
  drawRod(p);
}

/** 봉이 벽과 창에 드리운 그림자. 커튼보다 먼저 깐다 */
export function castRodShadow(p: Painter): void {
  castShadow(p, { left: ROD.left + 2, top: ROD.top + 2, width: ROD.width - 4, height: 2 });
}

function drawRod(p: Painter): void {
  p.rect(ROD.left, ROD.top, ROD.width, 1, tone('gold', 3)).rect(
    ROD.left,
    ROD.top + 1,
    ROD.width,
    1,
    tone('gold', 1),
  );
  for (const x of [ROD.left, ROD.left + ROD.width]) {
    p.cel(ellipse(x, ROD.top + 1, 2.6), 'gold', { base: 3, line: 1 });
  }
}

/** 봉 아래로 짧게 늘어진 레이스. 구멍 사이로 창밖이 비친다 */
const LACE_VALANCE = [
  'cccccccc',
  'cccccccc',
  'c.cc.ccc',
  'cccccccc',
  'cc.ccc.c',
  '.cccccd.',
  '..ccd...',
];

function drawLaceCurtain(): SpriteSource {
  const { left, width, top, height } = WINDOW;
  // 봉 끝의 장식까지 들어가게 양옆으로 조금 넉넉히 잡는다
  const margin = 22;
  const picture = new Painter(left + width + margin, top + height + 4);
  const laceWidth = LACE_VALANCE[0]?.length ?? 1;
  for (let x = left; x < left + width; x += laceWidth) {
    picture.stamp(LACE_VALANCE, x, ROD.top + 2, {
      c: tone('cream', 4),
      d: tone('cream', 2),
    });
  }
  drawCurtains(picture);
  const p = new Painter(width + margin * 2, height + margin);
  return p.draw(picture, margin - left, height + margin - picture.height).toSprite('seat-curtain');
}

// ── 등 ──

const LAMP = { width: 24, height: 40, cordHeight: 16 } as const;
const LAMP_SHADE = [
  '....bbbbbbbb....',
  '...byyygggGGb...',
  '..byycygggGGGb..',
  '.byyycygggGGGGb.',
  '.byyyygggggGGGb.',
  'byyyyygggggGGGGb',
  'bbbbbbbbbbbbbbbb',
  '.cwcwcwcwcwcwcw.',
  '..d..d.yy.d..d..',
  '......yccy......',
  '......yccy......',
  '.......yy.......',
];

/** 천장에서 내려온 작은 등. 갓 위에 왕관을 얹었다 */
function drawCrownLamp(): SpriteSource {
  const { width, height, cordHeight } = LAMP;
  const middle = width / 2;
  const p = new Painter(width, height);
  p.rect(middle - 1, 0, 2, cordHeight, tone('gold', 1)).rect(
    middle - 1,
    0,
    1,
    cordHeight,
    tone('gold', 3),
  );
  p.stamp(LAMP_SHADE, middle - 8, cordHeight + 5, SCENE_COLORS)
    .stamp(SMALL_CROWN, middle - 8, cordHeight - 1, SCENE_COLORS)
    .stamp(SMALL_HEART, middle - 3, cordHeight + 6, SCENE_COLORS);
  return p.toSprite('seat-lamp');
}

/** 2판의 레이스 탁자. 아침에 새미가 서는 조리대에 안 닿게 1판의 탁자보다 좁다 */
const SEAT_TABLE_WIDTH = 64;

export const WINDOW_SEAT: readonly SpriteSource[] = [
  drawOldChair(),
  drawOldTable(),
  drawReservedCard(),
  drawLaceTable('seat-table', SEAT_TABLE_WIDTH),
  drawHeartChair(),
  drawLaceCurtain(),
  drawCrownLamp(),
];
