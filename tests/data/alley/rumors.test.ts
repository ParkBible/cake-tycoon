import { describe, expect, it } from 'vitest';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { RUMORS, RUMOR_IDS, type RumorId } from '../../../src/data/alley/rumors';
import { SHOP_GUESTS } from '../../../src/data/alley/shopGuests';
import { SHOP_VISITS } from '../../../src/data/alley/visits';
import { DAYS } from '../../../src/data/days';
import { SCREEN_SHAPES } from '../../../src/config';
import {
  CREAM_NAMES,
  SHEET_NAMES,
  TOPPING_NAMES,
  type Ingredient,
  type Menu,
} from '../../../src/data/recipes';
import { LAYOUTS, RUMOR_NOTE } from '../../../src/scenes/alley/layout';
import { textWidth } from '../../support/pixelFont';

const nameOf = (ingredient: Ingredient): string => {
  switch (ingredient.kind) {
    case 'sheet':
      return `${SHEET_NAMES[ingredient.id]} 시트`;
    case 'cream':
      return CREAM_NAMES[ingredient.id];
    case 'topping':
      return TOPPING_NAMES[ingredient.id];
  }
};
const choicesFor = ({ sheets, creams, toppings }: Menu, { kind }: Ingredient) =>
  ({ sheet: sheets, cream: creams, topping: toppings })[kind];
const planOf = (id: RumorId) => {
  const plan = DAYS[RUMORS[id].day - 1];
  if (!plan) throw new Error(`${id}: 그런 날이 없다`);
  return plan;
};
const textOf = (id: RumorId): string => RUMORS[id].lines.map(({ text }) => text).join(' ');

describe('이웃이 알려 주는 소문', () => {
  it('만들어 둔 날마다 하나씩은 있고, 한 사람은 하루에 하나만 말한다', () => {
    const days = RUMOR_IDS.map((id) => RUMORS[id].day);
    expect(new Set(days).size).toBe(LAST_ALLEY_DAY);
    const tellers = RUMOR_IDS.map((id) => `${RUMORS[id].day}일차 ${RUMORS[id].from}`);
    expect(new Set(tellers).size).toBe(tellers.length);
  });

  it('인기라는 재료는 그날 팔고, 다른 것과 견주어 고를 수 있고, 이름을 똑같이 부른다', () => {
    for (const id of RUMOR_IDS) {
      const { news, toast, note, reply } = RUMORS[id];
      if (news.kind !== 'popular') continue;
      const choices = choicesFor(planOf(id).menu, news.ingredient);
      expect(choices).toContain(news.ingredient.id);
      expect(choices.length).toBeGreaterThan(1);
      const name = nameOf(news.ingredient);
      for (const text of [textOf(id), toast, note.join(' '), reply]) expect(text).toContain(name);
    }
  });

  it('누가 온다는 소문은 차를 안 우려도 그날 꼭 오는 사람의 이야기다', () => {
    for (const id of RUMOR_IDS) {
      const { news, day } = RUMORS[id];
      if (news.kind !== 'guest') continue;
      const visit = SHOP_GUESTS.find((guest) => guest.day === day && guest.id === news.guest);
      expect(visit?.needsBrew).toBe(false);
    }
  });

  it('위에 뜨는 말과 쪽지에 적는 말이 자리를 넘지 않는다', () => {
    const TOAST_MARGIN = 8;
    const { width, textX } = RUMOR_NOTE.entry;
    for (const id of RUMOR_IDS) {
      const { toast, note } = RUMORS[id];
      for (const shape of SCREEN_SHAPES) {
        const roomPx = LAYOUTS[shape].toast.width - 2 * TOAST_MARGIN;
        expect(textWidth(toast), toast).toBeLessThanOrEqual(roomPx);
      }
      for (const line of note) expect(textWidth(line), line).toBeLessThanOrEqual(width - textX);
    }
  });

  // 소문에는 "한참 뒤", "거의 같이"처럼 말로만 적혀 있다. 오는 때를 옮기면 대사도 함께 고친다
  describe('상구파가 온다는 소문은 정말로 오는 때와 같다', () => {
    const LONG_AFTER_MS = 20_000;
    const TOGETHER_MS = 10_000;
    const timesOf = (id: RumorId) => (SHOP_VISITS[RUMORS[id].day - 1] ?? []).map((it) => it.atMs);
    const looksOf = (id: RumorId) => (SHOP_VISITS[RUMORS[id].day - 1] ?? []).map((it) => it.look);

    it('이틀째에는 덩치가 먼저, 모자는 한참 뒤에', () => {
      const [first = 0, second = 0, ...others] = timesOf('one-by-one');
      expect(looksOf('one-by-one')).toEqual(['duchil', 'chan']);
      expect(second - first).toBeGreaterThan(LONG_AFTER_MS);
      expect(others).toEqual([]);
    });

    it('사흘째에는 둘이 거의 같이, 덩치는 한참 뒤에 한 번 더', () => {
      const [first = 0, second = 0, third = 0, ...others] = timesOf('twice-today');
      expect(looksOf('twice-today')).toEqual(['duchil', 'chan', 'duchil']);
      expect(second - first).toBeLessThan(TOGETHER_MS);
      expect(first).toBeLessThan(planOf('twice-today').durationMs / 3);
      expect(third).toBeGreaterThanOrEqual((planOf('twice-today').durationMs * 2) / 3);
      expect(others).toEqual([]);
    });
  });
});
