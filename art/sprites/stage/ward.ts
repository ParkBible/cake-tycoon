import type { Rect } from '../../../src/ui/rect.ts';
import { both, box, ellipse, polygon } from '../../mask.ts';
import { CASTLE_DRAWING } from '../../motifs.ts';
import type { Painter } from '../../painter.ts';
import { tone, type Tone } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawFoliage,
  drawGlint,
  raised,
  sunken,
} from '../../scenery.ts';
import type { SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 두 사람이 함께 지낸 병실. 침대를 발치에서 본다. 이불과 발치 난간은 앉은 사람 그림(art/mini.ts의 bedFoot)에 있다.
// 왼쪽은 말하는 사람의 큰 그림이 서는 자리라 비워 둔다

const WAINSCOT_TOP = 56;
const WINDOW: Rect = { left: 178, top: 12, width: 48, height: 38 };
/** 침대가 놓이는 가운데. src/scenes/story/stageLayout.ts의 left-bed, right-bed와 맞춘다 */
const BED_CENTER_XS = [148, 256] as const;
/** 벽이 끝나고 천장이 시작하는 높이 */
const CEILING_BOTTOM = -62;

// ── 벽과 바닥 ──

function drawWall(p: Painter): void {
  p.rect(0, CEILING_BOTTOM, STAGE_WIDTH, FLOOR_TOP - CEILING_BOTTOM, tone('cream', 4));
  // 벽지의 옅은 세로줄
  for (let x = 6; x < STAGE_WIDTH; x += 12) {
    p.rect(x, CEILING_BOTTOM, 1, WAINSCOT_TOP - CEILING_BOTTOM, tone('cream', 3));
  }
  p.rect(0, WAINSCOT_TOP, STAGE_WIDTH, FLOOR_TOP - WAINSCOT_TOP, tone('sage', 3));
  for (let x = 4; x < STAGE_WIDTH; x += 8) {
    p.rect(x, WAINSCOT_TOP + 5, 1, FLOOR_TOP - WAINSCOT_TOP - 9, tone('sage', 2)).rect(
      x + 1,
      WAINSCOT_TOP + 5,
      1,
      FLOOR_TOP - WAINSCOT_TOP - 9,
      tone('sage', 4),
    );
  }
  raised(p, { left: 0, top: WAINSCOT_TOP, width: STAGE_WIDTH, height: 4 }, 'cream');
  p.rect(0, WAINSCOT_TOP + 4, STAGE_WIDTH, 1, tone('sage', 1));
  raised(p, { left: 0, top: FLOOR_TOP - 4, width: STAGE_WIDTH, height: 4 }, 'cream');
}

const FLOOR_ROWS = [84, 90, 98, 109, 124, 144, 172, 220] as const;

/** 반질반질한 병원 바닥. 창으로 든 볕이 침대 사이에 떨어진다 */
function drawFloor(p: Painter): void {
  const centerX = STAGE_WIDTH / 2;
  FLOOR_ROWS.slice(1).forEach((bottom, row) => {
    const top = FLOOR_ROWS[row] ?? bottom;
    p.rect(0, top, STAGE_WIDTH, bottom - top, tone('stone', 4)).rect(
      0,
      bottom - 1,
      STAGE_WIDTH,
      1,
      tone('stone', 3),
    );
  });
  const bottomY = STAGE_BOTTOM;
  for (let column = -9; column <= 9; column++) {
    p.stroke(
      tone('stone', 3),
      [centerX + column * 24, FLOOR_TOP],
      [centerX + column * 74, bottomY],
    );
  }
  castShadow(p, { left: 0, top: FLOOR_TOP, width: STAGE_WIDTH, height: 2 });
  const sunbeam = polygon([176, 116], [224, 116], [212, 142], [150, 142]);
  p.repaint(sunbeam, 'stone', 'cream');
}

// ── 천장 ──

/** 천장과 형광등. 세로 화면에서만 보인다 */
function drawCeiling(p: Painter): void {
  p.rect(0, STAGE_TOP, STAGE_WIDTH, CEILING_BOTTOM - STAGE_TOP, tone('stone', 4));
  for (const y of [-90, -80, -71]) p.rect(0, y, STAGE_WIDTH, 1, tone('stone', 3));
  for (let column = -6; column <= 6; column++) {
    p.stroke(tone('stone', 3), [160 + column * 40, STAGE_TOP], [160 + column * 32, CEILING_BOTTOM]);
  }
  for (const centerX of [100, 220]) {
    const lamp = polygon(
      [centerX - 34, -92],
      [centerX + 34, -92],
      [centerX + 28, -74],
      [centerX - 28, -74],
    );
    p.cel(lamp, 'silver', { base: 4, line: 2 }).rect(centerX - 28, -83, 57, 1, tone('silver', 2));
  }
  castShadow(p, { left: 0, top: CEILING_BOTTOM, width: STAGE_WIDTH, height: 3 });
  raised(p, { left: 0, top: CEILING_BOTTOM - 1, width: STAGE_WIDTH, height: 4 }, 'cream');
}

const PAPER_STAR = ['...g...', '..gyg..', 'gyyyygG', '.gyygG.', '.gG.GG.'];
const PAPER_HEART = ['.pp.pp.', 'pwppppP', 'ppppppP', '.ppppP.', '..ppP..', '...P...'];
/** 다온이 오래 지내며 접어 매단 종이 장식. papers는 위에 매단 것부터 적는다 */
const PAPER_CHAINS = [
  { x: 84, papers: [PAPER_HEART, PAPER_STAR] },
  { x: 112, papers: [PAPER_STAR] },
  { x: 140, papers: [PAPER_HEART] },
  { x: 204, papers: [PAPER_STAR] },
  { x: 232, papers: [PAPER_HEART, PAPER_STAR] },
] as const;

function drawPaperChains(p: Painter): void {
  const string = 12;
  const step = string + PAPER_HEART.length;
  for (const { x, papers } of PAPER_CHAINS) {
    papers.forEach((paper, i) => {
      const top = CEILING_BOTTOM + 3 + i * step;
      p.rect(x, top, 1, string, tone('stone', 2)).stamp(paper, x - 3, top + string, SCENE_COLORS);
    });
  }
}

// ── 창 ──

const CURTAIN = { width: 11, tieTop: 26, tieHeight: 2 } as const;
const CURTAIN_FOLDS: readonly Tone[] = [3, 4, 3, 2, 3, 4, 3, 2, 3, 2, 1];

/** 끈으로 묶은 세이지색 커튼. isMirrored면 오른쪽 */
function drawCurtain(p: Painter, outerX: number, isMirrored: boolean): void {
  const top = WINDOW.top - 4;
  const height = WINDOW.height + 8;
  const { tieTop, tieHeight } = CURTAIN;
  for (let dy = 0; dy < height; dy++) {
    const fromTie = Math.abs(dy - tieTop) / tieTop;
    const width = Math.round(5 + (CURTAIN.width - 5) * Math.min(1, fromTie * 1.6));
    const isTie = dy >= tieTop && dy < tieTop + tieHeight;
    for (let dx = 0; dx < width; dx++) {
      const fold = CURTAIN_FOLDS[Math.floor((dx * CURTAIN_FOLDS.length) / width)] ?? 3;
      const x = isMirrored ? outerX - dx : outerX + dx;
      p.set(x, top + dy, isTie ? tone('cream', dx < 3 ? 4 : 2) : tone('sage', fold));
    }
  }
}

function drawWindow(p: Painter): void {
  const { left, top, width, height } = WINDOW;
  raised(p, { left: left - 4, top: top - 4, width: width + 8, height: height + 8 }, 'cream');
  p.rect(left - 1, top - 1, width + 2, height + 2, tone('cream', 1))
    .rect(left, top, width, height, tone('sky', 2))
    .rect(left, top + 16, width, height - 16, tone('sky', 3));
  drawCloud(p, left + 10, top + 14, 6);
  drawCloud(p, left + 28, top + 20, 5);
  // 병원 뜰의 언덕과 나무
  const glass = box(left, top, width, height);
  p.fill(both(ellipse(left + 12, top + height + 4, 30, 15), glass), tone('sage', 3))
    .fill(both(ellipse(left + 42, top + height + 5, 24, 12), glass), tone('leaf', 3))
    .rect(left + 33, top + height - 8, 2, 5, tone('choco', 2));
  drawFoliage(p, [[left + 34, top + height - 12, 5.6]]);
  drawGlint(p, { left: left + 2, top, width: 22, height }, left + 20);
  p.rect(left + width / 2 - 1, top, 2, height, tone('cream', 4))
    .rect(left + width / 2 + 1, top, 1, height, tone('cream', 2))
    .rect(left, top + 13, width, 1, tone('cream', 4))
    .rect(left, top + 14, width, 1, tone('cream', 2));
  castShadow(p, { left: left - 6, top: top + height + 4, width: width + 14, height: 2 });
  raised(p, { left: left - 8, top: top + height, width: width + 16, height: 4 }, 'cream');
  drawCurtain(p, left - 7, false);
  drawCurtain(p, left + width + 6, true);
  p.rect(left - 9, top - 6, width + 18, 2, tone('silver', 2))
    .rect(left - 9, top - 6, width + 18, 1, tone('silver', 4))
    .rect(left - 9, top - 4, width + 18, 1, tone('silver', 0));
}

// ── 가구 ──

/** 머리맡 난간과 베개 */
function drawHeadboard(p: Painter, centerX: number): void {
  const width = 46;
  const left = centerX - width / 2;
  castShadow(p, { left: left + 4, top: 54, width: width + 1, height: 32 });
  p.cel(box(left, 50, width, 54, 5), 'silver', {
    line: 0,
    light: box(left + 1, 51, 2, 50),
    shade: box(left + width - 4, 51, 4, 53),
  });
  p.cel(box(left + 4, 54, width - 8, 50, 3), 'cream', { base: 3, line: 1 });
  for (const x of [left + 11, left + 19, left + 27, left + 35]) {
    p.rect(x, 55, 1, 10, tone('cream', 2));
  }
  p.cel(box(centerX - 18, 64, 36, 23, 5), 'rose', {
    base: 4,
    line: 1,
    shade: box(centerX - 18, 81, 36, 6),
  });
  p.stroke(tone('rose', 3), [centerX - 14, 68], [centerX - 10, 71]).stroke(
    tone('rose', 3),
    [centerX + 13, 68],
    [centerX + 9, 71],
  );
}

/** 침대 사이 협탁. 케이크를 여기에 올린다. 옮기면 stageLayout.ts의 병실 cakePlace도 같이 옮긴다 */
function drawBedsideTable(p: Painter): void {
  const left = 185;
  const top = 82;
  const width = 34;
  const height = 30;
  castShadow(p, { left: left + 2, top: top + height - 1, width: width + 3, height: 3 });
  for (const x of [left + 2, left + width - 5]) p.rect(x, top + height - 2, 3, 3, tone('choco', 1));
  p.cel(box(left, top + 3, width, height - 4), 'caramel', {
    line: 0,
    shade: box(left + width - 4, top, 4, height),
  });
  for (const y of [top + 7, top + 18]) {
    sunken(p, { left: left + 4, top: y, width: width - 9, height: 9 }, 'caramel');
    p.rect(left + 15, y + 3, 4, 2, tone('gold', 3)).rect(
      left + 15,
      y + 5,
      4,
      1,
      tone('caramel', 1),
    );
  }
  raised(p, { left: left - 2, top, width: width + 4, height: 4 }, 'caramel');
  p.rect(left - 2, top + 4, width + 4, 1, tone('caramel', 0));
}

/** 링거 걸이 */
function drawDripStand(p: Painter, x: number): void {
  castShadow(p, { left: x - 5, top: 102, width: 14, height: 2 });
  p.rect(x, 38, 2, 62, tone('silver', 1))
    .rect(x, 38, 1, 62, tone('silver', 3))
    .rect(x - 6, 37, 14, 2, tone('silver', 1))
    .rect(x - 6, 37, 14, 1, tone('silver', 3))
    .rect(x - 6, 100, 14, 2, tone('silver', 0));
  p.cel(box(x - 9, 41, 8, 13, 2), 'sky', { base: 3, line: 0, light: box(x - 8, 42, 2, 5) })
    .rect(x - 8, 46, 6, 1, tone('sky', 1))
    .rect(x - 5, 54, 1, 3, tone('sky', 0))
    .stroke(tone('silver', 1), [x - 5, 57], [x - 6, 66], [x - 9, 74], [x - 14, 80]);
}

function drawClock(p: Painter): void {
  const [x, y] = [106, 24];
  castShadow(p, { left: x - 6, top: y + 8, width: 15, height: 2 });
  p.cel(ellipse(x, y, 9), 'rose', { base: 2, line: 0, light: ellipse(x - 5, y - 5, 4) });
  p.cel(ellipse(x, y, 6.6), 'cream', { base: 4, line: 1 });
  p.rect(x - 1, y - 4, 1, 5, tone('choco', 1)).rect(x - 1, y, 4, 1, tone('choco', 1));
}

/** 다온이 그려서 붙여 둔 성 */
function drawPinnedDrawing(p: Painter): void {
  castShadow(p, { left: 250, top: 38, width: 22, height: 2 });
  p.rect(248, 26, 22, 12, tone('cream', 2))
    .stamp(CASTLE_DRAWING, 249, 27)
    .rect(258, 25, 3, 3, tone('red', 2))
    .set(258, 25, tone('red', 4));
}

export function drawWard(): SpriteSource {
  const p = createStagePainter(tone('cream', 4));
  drawWall(p);
  drawCeiling(p);
  drawPaperChains(p);
  drawFloor(p);
  drawWindow(p);
  drawClock(p);
  drawDripStand(p, 294);
  for (const centerX of BED_CENTER_XS) drawHeadboard(p, centerX);
  drawPinnedDrawing(p);
  drawBedsideTable(p);
  return p.toSprite('stage-ward');
}
