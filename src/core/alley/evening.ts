import { EVENINGS, TOMORROW_LINES } from '../../data/alley/evenings';
import type { StoryCut } from '../../data/story';

/** 그날 저녁에 볼 장면. 맨 끝에 내일을 알리는 한 줄이 붙는다. 이야기가 없는 날이면 비어 있다 */
export function eveningCuts(day: number): readonly StoryCut[] {
  const cuts = EVENINGS[day - 1] ?? [];
  const last = cuts.at(-1);
  const tomorrow = TOMORROW_LINES[day - 1];
  if (!last || tomorrow === undefined) return cuts;
  const withTomorrow: StoryCut = {
    ...last,
    lines: [...last.lines, { speaker: null, text: tomorrow }],
  };
  return [...cuts.slice(0, -1), withTomorrow];
}
