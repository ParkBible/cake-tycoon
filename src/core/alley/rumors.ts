import { RUMORS, RUMOR_IDS, type Rumor, type RumorId } from '../../data/alley/rumors';
import type { DayPlan } from '../../data/days';
import type { Menu, PopularIngredients } from '../../data/recipes';
import type { Journey } from './journey';

// 이웃이 알려 주는 그날의 소문. 소문대로 되는 것은 들었는지와 상관없고, 들은 사람은 미리 준비할 수 있을 뿐이다

/** 그 사람에게서 지금 들을 수 있는 소문. 이미 들었거나 할 말이 없으면 null */
export function rumorFrom({ day, morning }: Journey, person: string): RumorId | null {
  const { isMainDone, rumors: heard } = morning;
  const isOpen = (id: RumorId): boolean => {
    const { from, isAfterMain } = RUMORS[id];
    return from === person && !heard.includes(id) && (isMainDone || !isAfterMain);
  };
  return rumorsOn(day).find(isOpen) ?? null;
}

export function hearRumor(journey: Journey, id: RumorId): Journey {
  const { morning } = journey;
  if (morning.rumors.includes(id)) return journey;
  return { ...journey, morning: { ...morning, rumors: [...morning.rumors, id] } };
}

/** 오늘 들은 소문. 들은 차례와 상관없이 늘 같은 순서로 보여 준다 */
export function rumorsHeard({ morning }: Journey): readonly Rumor[] {
  return RUMOR_IDS.filter((id) => morning.rumors.includes(id)).map((id) => RUMORS[id]);
}

/** 오늘 무엇이 인기인지 들었는지. 들은 날에만 재료 버튼에 "인기"라고 붙는다 */
export function knowsPopular(journey: Journey): boolean {
  return rumorsHeard(journey).some(({ news }) => news.kind === 'popular');
}

/** 소문난 재료를 그날 손님이 더 자주 찾는다. 소문이 없는 날은 그대로다 */
export function menuWithRumors({ day, menu }: Pick<DayPlan, 'day' | 'menu'>): Menu {
  const sought = rumorsOn(day)
    .map((id) => RUMORS[id].news)
    .filter((news) => news.kind === 'popular');
  if (sought.length === 0) return menu;
  const popular = sought.reduce<PopularIngredients>(
    (others, { ingredient }) => ({ ...others, [ingredient.kind]: ingredient.id }),
    menu.popular ?? {},
  );
  return { ...menu, popular };
}

function rumorsOn(day: number): readonly RumorId[] {
  return RUMOR_IDS.filter((id) => RUMORS[id].day === day);
}
