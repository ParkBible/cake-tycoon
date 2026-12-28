import { describe, expect, it } from 'vitest';
import { NEW_JOURNEY, finishMainStory, nextMorning } from '../../../src/core/alley/journey';
import {
  hearRumor,
  knowsPopular,
  menuWithRumors,
  rumorFrom,
  rumorsHeard,
} from '../../../src/core/alley/rumors';
import { RUMORS } from '../../../src/data/alley/rumors';
import { DAYS } from '../../../src/data/days';

const morningOf = (day: number) => ({ ...NEW_JOURNEY, day });
const toldOn = (day: number) => finishMainStory(morningOf(day));

describe('이웃이 알려 주는 소문', () => {
  it('그날 할 말이 있는 사람에게서만 들을 수 있다', () => {
    expect(rumorFrom(morningOf(2), 'auntie')).toBe('choco-cream');
    expect(rumorFrom(morningOf(3), 'auntie')).toBe('choco-sheet');
    expect(rumorFrom(morningOf(2), 'tea-grandpa')).toBeNull();
    expect(rumorFrom(morningOf(4), 'auntie')).toBeNull();
  });

  it('메인 이야기에서 벌어진 일은 그 이야기를 마친 뒤에야 들을 수 있다', () => {
    expect(rumorFrom(morningOf(2), 'deokbae')).toBeNull();
    expect(rumorFrom(toldOn(2), 'deokbae')).toBe('one-by-one');
  });

  it('한 번 들으면 또 듣지 않고, 다음 날 아침이면 잊는다', () => {
    const heard = hearRumor(morningOf(2), 'choco-cream');
    expect(rumorFrom(heard, 'auntie')).toBeNull();
    expect(hearRumor(heard, 'choco-cream')).toBe(heard);
    expect(rumorsHeard(nextMorning(heard))).toEqual([]);
  });

  it('들은 차례와 상관없이 늘 같은 순서로 보여 준다', () => {
    const heard = hearRumor(hearRumor(toldOn(2), 'one-by-one'), 'choco-cream');
    expect(rumorsHeard(heard)).toEqual([RUMORS['choco-cream'], RUMORS['one-by-one']]);
  });

  it('무엇이 인기인지는 그 소문을 들은 날에만 안다', () => {
    expect(knowsPopular(toldOn(2))).toBe(false);
    expect(knowsPopular(hearRumor(toldOn(2), 'one-by-one'))).toBe(false);
    expect(knowsPopular(hearRumor(toldOn(2), 'choco-cream'))).toBe(true);
  });

  it('소문난 재료는 듣지 않아도 그날 잘 나가고, 소문이 없는 날의 메뉴는 그대로다', () => {
    const popularOn = DAYS.slice(0, 3).map((plan) => menuWithRumors(plan).popular);
    expect(popularOn).toEqual([undefined, { cream: 'choco' }, { sheet: 'choco' }]);
    for (const plan of DAYS.slice(3)) expect(menuWithRumors(plan)).toBe(plan.menu);
  });
});
