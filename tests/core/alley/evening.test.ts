import { describe, expect, it } from 'vitest';
import { eveningCuts } from '../../../src/core/alley/evening';
import { EVENINGS, TOMORROW_LINES } from '../../../src/data/alley/evenings';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';

const linesOf = (day: number) => eveningCuts(day).flatMap(({ lines }) => lines);

describe('저녁 이야기', () => {
  it('그날 이야기를 다 하고 나서 내일을 알리는 한 줄로 끝난다', () => {
    EVENINGS.forEach((cuts, index) => {
      const written = cuts.flatMap(({ lines }) => lines);
      const lines = linesOf(index + 1);
      expect(lines.slice(0, -1)).toEqual(written);
      expect(lines.at(-1)).toEqual({ speaker: null, text: TOMORROW_LINES[index] });
    });
  });

  it('장면 수는 그대로다', () => {
    EVENINGS.forEach((cuts, index) => expect(eveningCuts(index + 1)).toHaveLength(cuts.length));
  });

  it('아직 안 만든 날에는 볼 것이 없다', () => {
    expect(eveningCuts(LAST_ALLEY_DAY + 1)).toEqual([]);
  });
});
