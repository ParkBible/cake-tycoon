import { FIRST_TEA_BRIEFING, FRIEND_BRIEFING, SHOP_BRIEFINGS } from '../../data/alley/shopTalk';
import { isFirstTeaDay, promisedFavor, type Journey } from './journey';
import { rumorsHeard } from './rumors';
import { isFriendComing } from './shopGuests';

/** 그날의 말에 덧붙이는 이야기의 수. 더 길면 문을 열기 전에 지친다 */
const MAX_EXTRAS = 2;

/** 문을 열기 전에 새미가 하는 말. 아침에 있었던 일을 덧붙이고, 많으면 꼭 알아야 하는 것부터 고른다 */
export function shopBriefing(journey: Journey): readonly string[] {
  const { day } = journey;
  const favor = promisedFavor(journey);
  const { day: friendDay, friend, line } = FRIEND_BRIEFING;
  const extras: readonly (readonly string[])[] = [
    ...(isFirstTeaDay(journey) ? [FIRST_TEA_BRIEFING] : []),
    ...(favor ? [[favor.briefing]] : []),
    ...(day === friendDay && isFriendComing(journey, friend) ? [[line]] : []),
    ...rumorsHeard(journey).map(({ reply }) => [reply]),
  ];
  return [...(SHOP_BRIEFINGS[day - 1] ?? []), ...extras.slice(0, MAX_EXTRAS).flat()];
}
