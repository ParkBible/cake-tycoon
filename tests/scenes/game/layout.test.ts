import { describe, expect, it } from 'vitest';
import { SCREEN_SHAPES } from '../../../src/config';
import { dayConfigFor } from '../../../src/core/economy';
import { DAYS } from '../../../src/data/days';
import { UPGRADES } from '../../../src/data/upgrades';
import {
  LEAVE_BUTTON_HIT_PADDING,
  ingredientHitPadding,
  ingredientRect,
  kitchenLayoutOf,
  ovenHitRect,
  ovenRect,
  plateHitRect,
  seatHitRect,
  type KitchenLayout,
} from '../../../src/scenes/game/layout';
import { cornerButtonRect } from '../../../src/ui/cornerButton';
import { expandRect, type Rect } from '../../../src/ui/rect';

/** 다 산 가게의 마지막 날. 누를 것이 가장 많다 */
function fullestDay() {
  const plan = DAYS.at(-1);
  if (!plan) throw new Error('날짜가 하나도 없다');
  return dayConfigFor(plan, {
    'oven-speed': UPGRADES['oven-speed'].length,
    'second-oven': UPGRADES['second-oven'].length,
    'third-plate': UPGRADES['third-plate'].length,
    'burn-warning': UPGRADES['burn-warning'].length,
    decor: UPGRADES.decor.length,
  });
}

function repeat(count: number, rectAt: (index: number) => Rect): Rect[] {
  return Array.from({ length: count }, (_, index) => rectAt(index));
}

/** 그 화면에서 누르는 자리 전부 */
function touchAreas(layout: KitchenLayout): Rect[] {
  const { seatCount, plateCount, ovenCount, menu } = fullestDay();
  const padding = ingredientHitPadding(layout);
  return [
    cornerButtonRect(layout.screen.width),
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

function isOverlapping(a: Rect, b: Rect): boolean {
  return (
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height
  );
}

describe.each(SCREEN_SHAPES)('장사 화면 배치 (%s)', (shape) => {
  const layout = kitchenLayoutOf(shape);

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
