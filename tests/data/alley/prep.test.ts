import { describe, expect, it } from 'vitest';
import { KITCHEN_TALK, PREP_STORIES } from '../../../src/data/alley/kitchen';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { PREPS, PREP_BY_DAY, PREP_IDS } from '../../../src/data/alley/prep';
import { DAYS } from '../../../src/data/days';
import { linesIn } from '../../support/alleyScript';

describe('재료 손질', () => {
  it('만든 날마다 손질할 재료와 새미가 할 말이 있고, 같은 놀이는 되풀이하지 않는다', () => {
    expect(PREP_BY_DAY).toHaveLength(LAST_ALLEY_DAY);
    expect(KITCHEN_TALK).toHaveLength(LAST_ALLEY_DAY);
    expect(new Set(PREP_BY_DAY).size).toBe(PREP_BY_DAY.length);
  });

  it('그날 메뉴에 있는 재료만 손질한다', () => {
    PREP_BY_DAY.forEach((id, index) => {
      const menu = DAYS[index]?.menu;
      const sold: readonly string[] = menu
        ? [
            ...menu.sheets.map((it) => `sheet-${it}`),
            ...menu.creams.map((it) => `cream-${it}`),
            ...menu.toppings.map((it) => `topping-${it}`),
          ]
        : [];
      const { ingredient } = PREPS[id];
      expect(sold).toContain(`${ingredient.kind}-${ingredient.id}`);
    });
  });

  it.each(PREP_IDS)('%s: 제 놀이를 한 번 하고, 앞뒤로 말을 나눈다', (id) => {
    const { opening, outcomes } = PREP_STORIES[id];
    expect(opening.filter(({ kind }) => kind === 'play')).toEqual([{ kind: 'play', game: id }]);
    expect(opening.at(-1)?.kind).toBe('play');
    expect(opening.some(({ kind }) => kind === 'ask')).toBe(true);
    expect(linesIn(outcomes.flatMap(({ steps }) => steps)).length).toBeGreaterThan(3);
  });
});
