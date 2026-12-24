import { describe, expect, it } from 'vitest';
import { EVENINGS } from '../../../src/data/alley/evenings';
import { FAVOR_ENDINGS } from '../../../src/data/alley/favorEndings';
import { SEAT_STORIES } from '../../../src/data/alley/seatStories';
import { MAIN_STORIES } from '../../../src/data/alley/mainStories';
import type { StoryCut } from '../../../src/data/story';
import { linesIn } from '../../support/alleyScript';

/** 창가 자리에 새것을 놓은 이야기와 맡은 부탁의 뒷이야기까지 */
const ALL_CUTS = [
  ...EVENINGS.flat(),
  ...Object.values(SEAT_STORIES),
  ...Object.values(FAVOR_ENDINGS).flatMap(({ kept, missed }) => [kept, missed]),
];

describe('저녁 이야기', () => {
  it('말하는 사람은 그 장면에 나와 있다', () => {
    const absent = ALL_CUTS.flatMap(({ actors, lines }) =>
      lines.filter(({ speaker }) => speaker && !actors.some(({ person }) => person === speaker)),
    );
    expect(absent).toEqual([]);
  });

  it('한 장면에 같은 사람이 둘이거나 한 자리에 두 사람이 겹치지 않는다', () => {
    for (const { actors } of ALL_CUTS) {
      expect(new Set(actors.map(({ person }) => person)).size).toBe(actors.length);
      expect(new Set(actors.map(({ spot }) => spot)).size).toBe(actors.length);
    }
  });

  it('"예약" 종이는 민구가 세운다는 말과 함께 나타나고, 그날 저녁 내내 서 있다', () => {
    const [firstEvening = []] = EVENINGS;
    const isPlacing = ({ lines }: StoryCut) => /"예약".*세워/.test(lines[0]?.text ?? '');
    const from = firstEvening.findIndex(isPlacing);
    expect(from).toBeGreaterThan(0);
    expect(firstEvening.map(({ hasCard = false }) => hasCard)).toEqual(
      firstEvening.map((_, index) => index >= from),
    );
  });

  it('한결은 사흘째 밤의 마지막 장면에서 처음으로 눈을 뜬다', () => {
    const cuts = EVENINGS.flat();
    const isEyesOpen = ({ lines }: StoryCut) =>
      lines.some((line) => line.speaker === 'hangyeol' && line.mood === 'stirred');
    expect(cuts.filter(isEyesOpen)).toEqual(cuts.slice(-1));
    const morningMoods = MAIN_STORIES.flatMap(({ steps }) =>
      linesIn(steps).flatMap((line) => (line.speaker === 'hangyeol' ? [line.mood] : [])),
    );
    expect(new Set(morningMoods)).toEqual(new Set(['calm']));
  });
});
