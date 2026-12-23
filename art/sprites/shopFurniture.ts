import { arch, box, polygon } from '../mask.ts';
import { SMALL_HEART } from '../motifs.ts';
import type { Painter } from '../painter.ts';
import { tone, type Tone } from '../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawFoliage,
  drawGlint,
  drawRoofTiles,
  raised,
  sunken,
} from '../scenery.ts';
import { flipRows } from '../sprite.ts';
import { CUPCAKES, SHELF_CAKES } from './smallCakes.ts';

// 가게 벽 앞에 놓는 가구

/** 성탑 모양 기둥. 가게 앞 건물의 탑과 같은 모양이다 */
function drawTurret(p: Painter, centerX: number, top: number, bottom: number): void {
  const half = 9;
  const roofHeight = 20;
  const eaves = top + roofHeight;
  for (let dx = -half; dx < half; dx++) {
    const face: Tone = dx < -6 ? 3 : dx < 2 ? 4 : dx < 6 ? 3 : 2;
    p.rect(centerX + dx, eaves, 1, bottom - eaves, tone('rose', face));
  }
  const roof = polygon([centerX, top], [centerX + half + 3, eaves], [centerX - half - 3, eaves]);
  drawRoofTiles(p, roof, 'berry', (x) => (x < centerX - 2 ? 3 : x < centerX + 4 ? 2 : 1));
  raised(p, { left: centerX - half - 3, top: eaves, width: half * 2 + 6, height: 3 }, 'cream');
  castShadow(p, { left: centerX - half, top: eaves + 3, width: half * 2, height: 2 });
  p.rect(centerX - 1, top - 3, 2, 4, tone('gold', 2)).set(centerX - 1, top - 4, tone('gold', 3));

  p.fill(arch(centerX - 5, eaves + 8, 10, 15), tone('cream', 3));
  p.fill(arch(centerX - 3, eaves + 10, 6, 13), tone('gold', 3));
  p.rect(centerX - 3, eaves + 16, 6, 1, tone('cream', 3))
    .rect(centerX - 6, eaves + 23, 12, 2, tone('cream', 4))
    .rect(centerX - 6, eaves + 25, 12, 1, tone('rose', 1))
    .stamp(SMALL_HEART, centerX - 3, eaves + 34, SCENE_COLORS);
  raised(p, { left: centerX - half - 1, top: bottom - 7, width: half * 2 + 2, height: 7 }, 'cream');
}

/** 성 모양 케이크 진열장 */
export function drawCastleCabinet(p: Painter, left: number, top: number, bottom: number): void {
  const body = { left: left + 20, top: top + 24, width: 48 } as const;
  // 성벽 위 울퉁불퉁한 돌
  for (let x = body.left; x < body.left + body.width; x += 12) {
    raised(p, { left: x + 2, top: body.top - 6, width: 8, height: 7 }, 'rose');
  }
  p.rect(body.left, body.top, body.width, bottom - body.top, tone('rose', 3));
  raised(p, { left: body.left, top: body.top, width: body.width, height: 3 }, 'cream');
  raised(p, { left: body.left, top: bottom - 7, width: body.width, height: 7 }, 'cream');

  const glass = { left: body.left + 4, top: body.top + 7, width: 40, height: 47 } as const;
  raised(
    p,
    { left: glass.left - 2, top: glass.top - 2, width: glass.width + 4, height: glass.height + 4 },
    'gold',
    2,
  );
  p.rect(glass.left, glass.top, glass.width, glass.height, tone('gold', 4))
    .rect(glass.left, glass.top, glass.width, 2, tone('cream', 2))
    .rect(glass.left, glass.top, 1, glass.height, tone('cream', 2));
  // 선반 세 칸. 케이크를 한 칸씩 밀어 놓아 줄마다 다르게 보인다
  const shelfGap = 15;
  SHELF_CAKES.forEach((cake, row) => {
    const shelfY = glass.top + 13 + row * shelfGap;
    const cupcake = CUPCAKES[row] ?? CUPCAKES[0];
    const other = CUPCAKES[row + 1] ?? CUPCAKES[0];
    const cakeX = row % 2 === 0 ? glass.left + 3 : glass.left + 25;
    const cupcakeX = row % 2 === 0 ? glass.left + 18 : glass.left + 4;
    p.rect(glass.left, shelfY, glass.width, 1, tone('caramel', 3))
      .rect(glass.left, shelfY + 1, glass.width, 1, tone('caramel', 2))
      .stamp(cake, cakeX, shelfY - cake.length, SCENE_COLORS)
      .stamp(cupcake, cupcakeX, shelfY - cupcake.length, SCENE_COLORS)
      .stamp(other, cupcakeX + 10, shelfY - other.length, SCENE_COLORS);
  });
  drawGlint(p, glass, glass.left + 26);
  drawTurret(p, left + 11, top, bottom);
  drawTurret(p, left + 77, top, bottom);
}

/** 폭이 좁은 세로 화면에서 진열장 대신 벽에 다는 케이크 선반 */
export function drawCakeShelf(p: Painter, centerX: number, boardY: number): void {
  const width = 64;
  const left = centerX - width / 2;
  castShadow(p, { left: left + 3, top: boardY + 4, width, height: 3 });
  for (const x of [left + 7, left + width - 11]) {
    p.fill(
      polygon([x, boardY + 4], [x + 4, boardY + 4], [x + 1, boardY + 10], [x, boardY + 10]),
      tone('gold', 1),
    );
  }
  raised(p, { left, top: boardY, width, height: 4 }, 'caramel');
  SHELF_CAKES.forEach((cake, i) => {
    p.stamp(cake, left + 4 + i * 23, boardY - cake.length, SCENE_COLORS);
  });
  for (const [i, x] of [16, 39].entries()) {
    const cupcake = CUPCAKES[i + 1] ?? CUPCAKES[0];
    p.stamp(cupcake, left + x, boardY - cupcake.length, SCENE_COLORS);
  }
}

const WINDOW = { width: 64, height: 54 } as const;
const FAR_CASTLE = [
  '.....R............R.....',
  '.....o............o.....',
  '....ooO....R.....ooO....',
  '...ooooO...o....ooooO...',
  '..ooooooO.ooO..ooooooO..',
  '...wwwp..ooooO..wwwp....',
  '...wkwp.ooooooO.wkwp....',
  '...wwwp..wwwp...wwwp....',
  '...wwwpwpwkwpwpwwwwp....',
  '...wwwpwwwwwpwwpwwwp....',
  '...wwwwwwwwwwwwwwwwp....',
  '...wwwwwwwkkwwwwwwwp....',
  '...wwwwwwwkkwwwwwwwp....',
];
const CURTAIN = [
  'pwppPppwpPpppPpP',
  'pwppPppwpPpppPP.',
  'pwppPppwpPppPP..',
  'pwppPppwpPppP...',
  'pwppPppwpPpP....',
  'pwppPppwpPP.....',
  'pwppPppwPP......',
  'pwppPppPP.......',
  'pwppPpPP........',
  'pwppPPP.........',
  'pwpPPP..........',
  'ggyggG..........',
  'GGgGGb..........',
  'pwpPPo..........',
  'pwppPpP.........',
  'pwppPppP........',
  'pwppPppwP.......',
  'pwppPppwP.......',
  'pwppPppwPP......',
  'pwppPppwpP......',
  'PPPPoPPPPo......',
];

/** 멀리 성이 보이는 아치 창 */
export function drawCastleWindow(p: Painter, left: number, top: number): void {
  const { width, height } = WINDOW;
  const sillY = top + height;
  castShadow(p, { left: left - 3, top: sillY + 5, width: width + 12, height: 3 });
  p.cel(arch(left - 6, top - 6, width + 12, height + 6), 'cream', {
    line: 1,
    shade: box(left + width + 2, top, 6, height),
  });
  p.fill(arch(left - 2, top - 2, width + 4, height + 2), tone('gold', 2));
  const glass = arch(left, top, width, height);
  p.fill(glass, tone('sky', 3));

  const scene = [
    [box(left, top, width, 16), tone('sky', 2)],
    [
      polygon(
        [left, sillY - 12],
        [left + 22, sillY - 19],
        [left + 44, sillY - 13],
        [left + width, sillY - 18],
        [left + width, sillY],
        [left, sillY],
      ),
      tone('sage', 3),
    ],
    [
      polygon(
        [left, sillY - 7],
        [left + 18, sillY - 9],
        [left + 40, sillY - 6],
        [left + width, sillY - 10],
        [left + width, sillY],
        [left, sillY],
      ),
      tone('leaf', 3),
    ],
  ] as const;
  for (const [mask, color] of scene) {
    p.fill({ bounds: mask.bounds, has: (x, y) => glass.has(x, y) && mask.has(x, y) }, color);
  }
  drawCloud(p, left + 10, top + 20, 7);
  drawCloud(p, left + 40, top + 15, 5);
  p.stamp(FAR_CASTLE, left + 30, sillY - 25, SCENE_COLORS);
  drawFoliage(
    p,
    [
      [left + 27, sillY - 9, 4],
      [left + 33, sillY - 7, 3.4],
    ],
    'sage',
  );
  drawFoliage(p, [[left + 55, sillY - 9, 4.4]], 'sage');

  // 창살과 커튼, 창턱
  p.rect(left + width / 2 - 1, top - 1, 2, height, tone('cream', 4))
    .rect(left + width / 2 + 1, top, 1, height, tone('cream', 2))
    .rect(left, top + 26, width, 2, tone('cream', 4))
    .rect(left, top + 28, width, 1, tone('cream', 2));
  const curtainY = sillY - CURTAIN.length;
  p.stamp(CURTAIN, left, curtainY, SCENE_COLORS).stamp(
    flipRows(CURTAIN),
    left + width - 16,
    curtainY,
    SCENE_COLORS,
  );
  raised(p, { left: left - 9, top: sillY, width: width + 18, height: 5 }, 'cream');
  p.rect(left - 9, sillY + 4, width + 18, 1, tone('cream', 1));
}

/** 나무 상판을 얹은 세이지색 붙박이장 문짝. 가운데에 금 손잡이가 달렸다 */
export function drawCupboardDoor(
  p: Painter,
  { left, top, width, height }: { left: number; top: number; width: number; height: number },
  knobAt: 'middle' | 'top' = 'middle',
): void {
  raised(p, { left, top, width, height }, 'sage');
  sunken(p, { left: left + 4, top: top + 4, width: width - 8, height: height - 8 }, 'sage');
  const knobY = knobAt === 'middle' ? top + Math.floor(height / 2) - 1 : top + 8;
  const knobX = left + Math.floor(width / 2) - 1;
  p.rect(knobX, knobY, 3, 3, tone('gold', 2))
    .set(knobX, knobY, tone('gold', 4))
    .rect(knobX, knobY + 3, 3, 1, tone('sage', 1));
}
