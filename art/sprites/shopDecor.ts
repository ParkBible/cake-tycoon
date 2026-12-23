import { box, ellipse, polygon, union } from '../mask.ts';
import { Painter } from '../painter.ts';
import { tone } from '../ramps.ts';
import { SCENE_COLORS, raised, scatter } from '../scenery.ts';
import { mirrorRows, type SpriteSource } from '../sprite.ts';

// 가게 벽과 카운터에 다는 것. 상점에서 사는 꾸미기와 가게 이름을 적는 간판

/** 하트 모양으로 다듬은 나무 화분 */
function heartPot(): SpriteSource {
  const p = new Painter(24, 26);
  p.rect(11, 14, 2, 5, tone('choco', 2));
  const heart = union(
    ellipse(7.2, 5.8, 5.9, 5.4),
    ellipse(16.8, 5.8, 5.9, 5.4),
    polygon([1.9, 7.6], [22.1, 7.6], [12, 17]),
  );
  p.cel(heart, 'leaf', {
    base: 2,
    line: 0,
    light: union(ellipse(6.4, 5, 3.6, 3), ellipse(15.6, 5, 3.2, 2.8), ellipse(10.4, 9, 2.8, 2)),
    shade: polygon([23, 5], [23, 10], [12, 18], [9, 14], [15, 12]),
  });
  for (let y = 2; y < 15; y++) {
    for (let x = 2; x < 22; x++) {
      if (heart.has(x - 1, y - 1) && heart.has(x + 1, y + 1) && scatter(x, y, 3) < 0.14) {
        p.tint(box(x, y, 2, 1), 1);
      }
    }
  }
  for (const [x, y] of [
    [5, 7],
    [14, 4],
    [17, 8],
    [10, 11],
  ] as const) {
    p.stamp(['.p.', 'pyp', '.o.'], x, y, SCENE_COLORS);
  }
  p.cel(polygon([6, 18], [18, 18], [16, 26], [8, 26]), 'rose', {
    line: 0,
    shade: box(13, 18, 5, 8),
  });
  raised(p, { left: 5, top: 17, width: 14, height: 3 }, 'cream');
  p.rect(5, 19, 14, 1, tone('cream', 0)).stamp(['r.r', 'rrr', '.r.'], 10, 21, SCENE_COLORS);
  return p.toSprite('heart-pot');
}

/** 촛불과 유리구슬이 달린 샹들리에. 줄 끝이 천장 띠에 닿는다 */
function chandelier(): SpriteSource {
  const rows = mirrorRows([
    '.......................G',
    '.......................b',
    '.......................G',
    '.......................b',
    '......................bG',
    '.....y......y........bgg',
    '....yCy....yCy.......bgy',
    '....gyg....gyg........bg',
    '.....g......g..........G',
    '....ccd....ccd........bg',
    '....ccd....ccd.......bgy',
    '....ccd....ccd.......bgg',
    '....ccd....ccd......bggy',
    '...gggGb..gggGb.....bggy',
    '....bbb....bbb......bGgg',
    '.....Gb.....Gb.....bGggg',
    '.....bGb....bGb...bGgggy',
    '......bGGbbbbGGGGGGgggyy',
    '.......bbGGGGGGggggggggg',
    '....t....bbbbbbbbbGGGGGG',
    '...tct...t....t...bbbbbb',
    '...tct..tct..tct...t..bG',
    '....t...tct..tct..tct..b',
    '.........t....t...tct..p',
    '...................t..pp',
    '......................pP',
    '.......................P',
    '.......................o',
  ]);
  return new Painter(48, 28).stamp(rows, 0, 0, SCENE_COLORS).toSprite('chandelier');
}

export const DECOR_SPRITES: readonly SpriteSource[] = [heartPot(), chandelier()];

// ── 간판 (가게 이름 길이에 맞춰 가운데를 늘인다) ──

// 카운터에 붙은 판이고 어떤 길이로든 이어 붙여야 해서, 짙은 테두리 대신 금테를 직접 그린다
const SIGN_HEIGHT = 16;
const SIGN_LEFT_ROWS = [
  '.....bGGGGGG',
  '...bGgyyyyyy',
  '..bGygCCCCCC',
  '.bGygccccccc',
  '.Ggycccccccc',
  'bGgccrcrcccc',
  'Ggycrrrrrccc',
  'GgycrrrrRccc',
  'GgyccrrRcccc',
  'bGgcccRccccc',
  '.Ggycccccccc',
  '.bGygccccccc',
  '..bGygcccccc',
  '...bGggggggg',
  '.....bGGGGGG',
  '......bbbbbb',
];
const SIGN_MIDDLE_COLUMN = [...'GyCccccccccccgGb'];

export const SIGN_SPRITES: readonly SpriteSource[] = [
  new Painter(12, SIGN_HEIGHT).stamp(SIGN_LEFT_ROWS, 0, 0, SCENE_COLORS).toSprite('shop-sign-end'),
  new Painter(8, SIGN_HEIGHT)
    .stamp(
      SIGN_MIDDLE_COLUMN.map((pixel) => pixel.repeat(8)),
      0,
      0,
      SCENE_COLORS,
    )
    .toSprite('shop-sign-middle'),
];
