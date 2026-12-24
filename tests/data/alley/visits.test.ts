import { describe, expect, it } from 'vitest';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { SHOP_VISITS } from '../../../src/data/alley/visits';
import { DAYS } from '../../../src/data/days';

describe('상구파가 가게로 찾아오는 때', () => {
  const days = SHOP_VISITS.map((visits, index) => ({ day: index + 1, visits }));

  it('만들어 둔 날마다 한 번은 온다', () => {
    expect(days).toHaveLength(LAST_ALLEY_DAY);
    for (const { visits } of days) expect(visits.length).toBeGreaterThan(0);
  });

  it.each(days)('$day일차: 이른 것부터 적혀 있고, 문을 닫기 전에 온다', ({ day, visits }) => {
    const times = visits.map(({ atMs }) => atMs);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-1)).toBeLessThan(DAYS[day - 1]?.durationMs ?? 0);
  });
});
