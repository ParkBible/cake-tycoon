import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../../art/index.ts';
import { tone } from '../../../art/ramps.ts';
import { SCREEN_SHAPES } from '../../../src/config';
import { dayConfigFor } from '../../../src/core/economy';
import { DAYS } from '../../../src/data/days';
import {
  LEAVE_BUTTON_HIT_PADDING,
  ingredientHitPadding,
  ingredientRect,
  kitchenLayoutOf,
  ovenHitRect,
  ovenRect,
  plateCenterX,
  plateHitRect,
  plateTop,
  seatHitRect,
  type KitchenLayout,
} from '../../../src/scenes/game/layout';
import { cornerButtonHitRect } from '../../../src/ui/cornerButton';
import { expandRect, type Rect } from '../../../src/ui/rect';
import { SPRITE_KEYS } from '../../../src/ui/sprites';
import { ALL_UPGRADES } from '../../support/upgrades';

/** 다 산 가게의 마지막 날. 누를 것이 가장 많다 */
function fullestDay() {
  const plan = DAYS.at(-1);
  if (!plan) throw new Error('날짜가 하나도 없다');
  return dayConfigFor(plan, ALL_UPGRADES);
}

function repeat<T>(count: number, make: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => make(index));
}

/** 소리 버튼을 뺀 누르는 자리 전부 */
function kitchenTouchAreas(layout: KitchenLayout): Rect[] {
  const { seatCount, plateCount, ovenCount, menu } = fullestDay();
  const padding = ingredientHitPadding(layout);
  return [
    ...repeat(seatCount, (seat) => seatHitRect(layout, seat)),
    ...repeat(plateCount, (plate) => plateHitRect(layout, plate)),
    ...repeat(ovenCount, (oven) => ovenHitRect(layout, oven)),
    layout.trashHit,
    ...menu.sheets.map((_, row) => expandRect(ingredientRect(layout, 'sheet', row), padding)),
    ...menu.creams.map((_, row) => expandRect(ingredientRect(layout, 'cream', row), padding)),
    ...menu.toppings.map((_, row) => expandRect(ingredientRect(layout, 'topping', row), padding)),
    expandRect(layout.quit.rect, LEAVE_BUTTON_HIT_PADDING),
    expandRect(layout.restart.rect, LEAVE_BUTTON_HIT_PADDING),
  ];
}

function touchAreas(layout: KitchenLayout): Rect[] {
  return [cornerButtonHitRect(layout.screen.width), ...kitchenTouchAreas(layout)];
}

function isOverlapping(a: Rect, b: Rect): boolean {
  return (
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height
  );
}

function spriteRows(name: string): readonly string[] {
  const sprite = SPRITES.find((candidate) => candidate.name === name);
  if (!sprite) throw new Error(`${name} 그림이 없다`);
  return sprite.rows;
}

describe.each(SCREEN_SHAPES)('장사 화면 배치 (%s)', (shape) => {
  const layout = kitchenLayoutOf(shape);
  const wall = spriteRows(SPRITE_KEYS.shopWall(shape));
  const kitchen = spriteRows(SPRITE_KEYS.shopKitchen(shape));

  it('벽 그림이 끝나는 높이에서 주방 그림이 시작해 화면 맨 아래까지 채운다', () => {
    expect(wall.length).toBe(layout.counterTop);
    expect(wall.length + kitchen.length).toBe(layout.screen.height);
    expect([wall[0]?.length, kitchen[0]?.length]).toEqual([
      layout.screen.width,
      layout.screen.width,
    ]);
  });

  it('샹들리에를 다는 높이가 벽 그림의 천장 띠 끝과 맞는다', () => {
    const goldTrim = tone('gold', 1).repeat(layout.screen.width);
    expect(wall.indexOf(goldTrim)).toBe(layout.valanceBottom);
  });

  it('접시가 모두 주방 그림의 작업대 위에 놓인다', () => {
    const stand = spriteRows(SPRITE_KEYS.cakeStand);
    const width = stand[0]?.length ?? 0;
    const top = plateTop(layout) - layout.counterTop;
    const underPlates = repeat(fullestDay().plateCount, (plate) => {
      const left = plateCenterX(layout, plate) - width / 2;
      return kitchen.slice(top, top + stand.length).map((row) => row.slice(left, left + width));
    });
    const tablecloth = [tone('cream', 4), tone('cream', 3), tone('rose', 4)];
    const offTable = underPlates
      .flat()
      .filter((row) => [...row].some((pixel) => !tablecloth.includes(pixel)));
    expect(offTable).toEqual([]);
  });

  it('누르는 자리끼리 겹치지 않는다', () => {
    const areas = touchAreas(layout);
    const overlapping = areas.flatMap((area, i) =>
      areas.slice(i + 1).flatMap((other) => (isOverlapping(area, other) ? [[area, other]] : [])),
    );
    expect(overlapping).toEqual([]);
  });

  it('누르는 자리가 화면 밖으로 나가지 않는다', () => {
    const { width, height } = layout.screen;
    const outside = touchAreas(layout).filter(
      (area) =>
        area.left < 0 ||
        area.top < 0 ||
        area.left + area.width > width ||
        area.top + area.height > height,
    );
    expect(outside).toEqual([]);
  });

  it('휴대폰에서도 누르기 쉽게 누르는 높이가 44px 이상이다', () => {
    const heights = kitchenTouchAreas(layout).map((area) => area.height);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
  });

  it('튜토리얼 말풍선이 첫 이틀 동안 누를 것을 가리지 않는다', () => {
    const tutorialDays = DAYS.slice(0, 2);
    const rows = Math.max(
      ...tutorialDays.flatMap(({ menu }) => [menu.sheets.length, menu.creams.length]),
    );
    const usedAreas = [
      ovenRect(layout, 0),
      layout.trashHit,
      layout.quit.rect,
      layout.restart.rect,
      ...repeat(rows, (row) => ingredientRect(layout, 'sheet', row)),
      ...repeat(rows, (row) => ingredientRect(layout, 'cream', row)),
    ];
    expect(tutorialDays.every(({ menu }) => menu.toppings.length === 0)).toBe(true);
    expect(usedAreas.filter((area) => isOverlapping(area, layout.tutorialBubble))).toEqual([]);
  });
});
