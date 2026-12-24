import { EVENINGS, TOMORROW_LINES } from '../../data/alley/evenings';
import { FAVOR_ENDINGS } from '../../data/alley/favorEndings';
import { SEAT_STORIES } from '../../data/alley/seatStories';
import { SEAT_PIECES } from '../../data/alley/windowSeat';
import type { StoryCut } from '../../data/story';
import type { Journey } from './journey';

/** 오늘 저녁에 볼 장면. 창가 자리에 새것을 놓았으면 그 이야기부터 하고, 맡은 부탁의 뒷이야기와 그날 이야기가 뒤를 잇는다 */
export function eveningCuts(journey: Journey): readonly StoryCut[] {
  const { day, seatLevel, seatStoriesSeen } = journey;
  const placed = SEAT_PIECES.slice(seatStoriesSeen, seatLevel);
  return [...placed.map((piece) => SEAT_STORIES[piece]), ...favorEnding(journey), ...storyOf(day)];
}

/** 오늘 맡은 부탁이 어떻게 됐는지. 안 맡았거나 장사를 건너뛰었으면 비어 있다 */
function favorEnding({ morning, keptFavors }: Journey): readonly StoryCut[] {
  const { favor } = morning;
  if (favor === null) return [];
  return [FAVOR_ENDINGS[favor][keptFavors.includes(favor) ? 'kept' : 'missed']];
}

/** 그날 이야기. 맨 끝에 내일을 알리는 한 줄이 붙는다. 이야기가 없는 날이면 비어 있다 */
function storyOf(day: number): readonly StoryCut[] {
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
