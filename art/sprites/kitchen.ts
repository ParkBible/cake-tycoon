import type { Rect } from '../../src/ui/rect.ts';
import { box, ellipse, polygon, union } from '../mask.ts';
import { SMALL_HEART } from '../motifs.ts';
import { Painter } from '../painter.ts';
import { tone, type Material, type Tone } from '../ramps.ts';
import { SCENE_COLORS, castShadow, raised } from '../scenery.ts';
import { TRANSPARENT, type SpriteSource } from '../sprite.ts';

// 작업대와 오븐 자리에 놓이는 것들. 가게가 공주풍이라 쇠로 된 것에도 분홍과 금테를 둘렀다

const OVEN = { width: 88, height: 84 } as const;
/** 창 안의 시트와 진행 막대는 게임이 그 위에 그린다. 자리를 옮기면 src/scenes/game/OvenView.ts도 같이 옮긴다 */
const OVEN_WINDOW: Rect = { left: 12, top: 21, width: 64, height: 38 };
const OVEN_RACK_Y = 54;
const PROGRESS_SLOT: Rect = { left: 8, top: 67, width: 72, height: 10 };

interface OvenLook {
  readonly name: string;
  readonly isHot: boolean;
  readonly body: Material;
  readonly bodyTone?: Tone;
}

function drawOven({ name, isHot, body, bodyTone = 3 }: OvenLook): SpriteSource {
  const { width, height } = OVEN;
  const p = new Painter(width, height);
  // 짧은 다리와 법랑 몸통
  for (const x of [6, width - 14]) p.rect(x, height - 3, 8, 3, tone(body, 0));
  p.cel(box(0, 0, width, height - 1, 4), body, {
    base: bodyTone,
    line: 0,
    shade: union(box(width - 4, 0, 4, height), box(0, height - 6, width, 6)),
    light: box(1, 14, 2, height - 22),
  });

  // 손잡이가 달린 위쪽 판
  p.cel(box(0, 0, width, 14, 4), 'cream', { base: 4, line: 1, shade: box(0, 11, width, 3) });
  p.rect(1, 13, width - 2, 1, tone('gold', 2)).rect(1, 14, width - 2, 1, tone(body, 1));
  for (const x of [11, 21, 67, 77]) {
    p.cel(ellipse(x, 7, 3), 'gold', { base: 3, line: 1 }).rect(x - 1, 5, 1, 2, tone('gold', 4));
  }
  p.stamp(SMALL_HEART, 41, 5, SCENE_COLORS)
    .rect(31, 6, 7, 1, tone('gold', 2))
    .rect(49, 6, 7, 1, tone('gold', 2));

  drawOvenWindow(p, isHot);

  // 진행 막대 자리
  const slot = PROGRESS_SLOT;
  p.cel(box(slot.left, slot.top, slot.width, slot.height, 2), 'cream', { base: 4, line: 1 });
  p.rect(slot.left + 2, slot.top + 1, slot.width - 4, 1, tone('cream', 2));
  return p.toSprite(name);
}

function drawOvenWindow(p: Painter, isHot: boolean): void {
  const { left, top, width, height } = OVEN_WINDOW;
  raised(p, { left: left - 4, top: top - 4, width: width + 8, height: height + 8 }, 'cream');
  p.rect(left - 2, top - 2, width + 4, height + 4, tone('gold', 1))
    .rect(left - 2, top - 2, width + 3, 1, tone('gold', 3))
    .rect(left - 2, top - 2, 1, height + 3, tone('gold', 3));
  const glass = box(left, top, width, height);
  p.fill(glass, isHot ? tone('amber', 2) : tone('night', 1));
  if (isHot) {
    p.fill(box(left + 4, top + 5, width - 8, height - 9), tone('amber', 3))
      .fill(box(left + 12, top + 9, width - 24, height - 17), tone('amber', 4))
      .rect(left, top, width, 2, tone('amber', 1));
    // 위아래로 달아오른 열선
    for (let x = left + 4; x < left + width - 4; x += 8) {
      p.rect(x, top + 2, 6, 2, tone('red', 2)).rect(x, top + 2, 6, 1, tone('red', 4));
      p.rect(x, top + height - 2, 6, 1, tone('red', 2));
    }
  } else {
    p.rect(left, top, width, 3, tone('night', 0))
      .rect(left, top, 2, height, tone('night', 0))
      .rect(left + 2, top + 16, width - 2, 1, tone('night', 2));
  }
  // 유리에 비친 빛
  const glint = polygon(
    [left + 46, top],
    [left + 53, top],
    [left + 53 - height * 0.6, top + height],
    [left + 46 - height * 0.6, top + height],
  );
  const thin = polygon(
    [left + 56, top],
    [left + 58, top],
    [left + 58 - height * 0.6, top + height],
    [left + 56 - height * 0.6, top + height],
  );
  if (!isHot) p.tint(union(glint, thin), 1);
  // 쇠 선반
  p.rect(left, OVEN_RACK_Y, width, 1, tone('silver', 3)).rect(
    left,
    OVEN_RACK_Y + 1,
    width,
    1,
    tone('silver', 0),
  );
}

export const OVEN_SPRITES: readonly SpriteSource[] = [
  drawOven({ name: 'oven-off', isHot: false, body: 'rose' }),
  drawOven({ name: 'oven-on', isHot: true, body: 'rose' }),
  // 타기 직전에 깜빡일 때 쓰는 붉은 오븐. 분홍 오븐과 번갈아 나와도 눈에 띄게 짙은 빨강으로 칠한다
  drawOven({ name: 'oven-warning', isHot: true, body: 'red', bodyTone: 2 }),
];

function drawTrash(): SpriteSource {
  const p = new Painter(32, 33);
  p.cel(polygon([4, 8], [28, 8], [26, 33], [6, 33]), 'rose', {
    line: 0,
    light: box(6, 9, 3, 23),
    shade: box(21, 9, 8, 24),
  });
  for (const x of [12, 19]) p.rect(x, 11, 1, 19, tone('rose', 2));
  p.cel(ellipse(16, 20.5, 5.5), 'cream', { base: 4, line: 1 }).stamp(
    SMALL_HEART,
    14,
    18,
    SCENE_COLORS,
  );
  castShadow(p, { left: 5, top: 9, width: 22, height: 2 });
  // 뚜껑과 손잡이
  p.cel(box(12, 0, 8, 5, 2), 'gold', { base: 2, line: 0 }).rect(14, 2, 4, 3, TRANSPARENT);
  p.cel(box(2, 3, 28, 6, 2), 'silver', {
    line: 0,
    light: box(4, 4, 14, 1),
    shade: box(2, 7, 28, 2),
  });
  return p.toSprite('trash');
}
export const TRASH = drawTrash();

/** 접시. 케이크 가게답게 다리 달린 케이크 스탠드로 그렸다 */
function drawCakeStand(): SpriteSource {
  const p = new Painter(52, 11);
  p.cel(polygon([22, 4], [30, 4], [30, 7], [35, 11], [17, 11], [22, 7]), 'silver', {
    line: 0,
    shade: box(27, 4, 10, 7),
  });
  p.cel(box(0, 0, 52, 5, 2), 'cream', { base: 4, line: 0, shade: box(1, 3, 50, 1) });
  for (let x = 3; x < 49; x += 4) p.rect(x, 3, 2, 1, tone('rose', 2));
  return p.toSprite('cake-stand');
}
export const CAKE_STAND = drawCakeStand();
