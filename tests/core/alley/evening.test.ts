import { describe, expect, it } from 'vitest';
import { eveningCuts } from '../../../src/core/alley/evening';
import { NEW_JOURNEY, finishMainStory, type Journey } from '../../../src/core/alley/journey';
import { acceptFavor, recordShop, skipShop } from '../../../src/core/alley/neighbors';
import { EVENINGS, TOMORROW_LINES } from '../../../src/data/alley/evenings';
import { FAVOR_ENDINGS } from '../../../src/data/alley/favorEndings';
import { FAVORS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { SEAT_STORIES } from '../../../src/data/alley/seatStories';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';

const eveningOf = (day: number, seatLevel = 0, seatStoriesSeen = 0) =>
  eveningCuts({ ...NEW_JOURNEY, day, seatLevel, seatStoriesSeen });
const linesOf = (day: number) => eveningOf(day).flatMap(({ lines }) => lines);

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
    EVENINGS.forEach((cuts, index) => expect(eveningOf(index + 1)).toHaveLength(cuts.length));
  });

  it('아직 안 만든 날에는 볼 것이 없다', () => {
    expect(eveningOf(LAST_ALLEY_DAY + 1)).toEqual([]);
  });

  it('창가 자리에 새것을 놓은 저녁에는 놓은 차례대로 그 이야기부터 본다', () => {
    const plain = eveningOf(2);
    expect(eveningOf(2, 1)).toEqual([SEAT_STORIES.table, ...plain]);
    expect(eveningOf(2, 3, 1)).toEqual([SEAT_STORIES.chairs, SEAT_STORIES.curtain, ...plain]);
  });

  it('놓은 이야기를 이미 봤으면 다시 나오지 않는다', () => {
    expect(eveningOf(3, 2, 2)).toEqual(eveningOf(3));
  });

  describe.each(FAVOR_IDS)('%s 부탁을 맡은 날', (id) => {
    const { day } = FAVORS[id];
    const promised = acceptFavor(finishMainStory({ ...NEW_JOURNEY, day }), id);
    const afterShop = (isDone: boolean): Journey =>
      recordShop(promised, { favor: { isDone, reward: FAVORS[id].favor.reward }, stars: 2 });

    it('지켰는지에 따라 그 이웃의 뒷이야기를 그날 이야기보다 먼저 본다', () => {
      const { kept, missed } = FAVOR_ENDINGS[id];
      expect(eveningCuts(afterShop(true))).toEqual([kept, ...eveningOf(day)]);
      expect(eveningCuts(afterShop(false))).toEqual([missed, ...eveningOf(day)]);
    });

    it('창가 자리에 새것을 놓았으면 그 이야기가 맨 앞이다', () => {
      const [first, second] = eveningCuts({ ...afterShop(true), seatLevel: 1 });
      expect([first, second]).toEqual([SEAT_STORIES.table, FAVOR_ENDINGS[id].kept]);
    });

    it('장사를 건너뛰었으면 부탁 이야기는 나오지 않는다', () => {
      expect(eveningCuts(skipShop(promised))).toEqual(eveningOf(day));
    });
  });
});
