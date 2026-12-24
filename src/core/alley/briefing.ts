import { FAVORS } from '../../data/alley/favors';
import { FIRST_TEA_BRIEFING, SHOP_BRIEFINGS } from '../../data/alley/shopTalk';
import { isFirstTeaDay, type Journey } from './journey';

/** 문을 열기 전에 새미가 하는 말. 아침에 차를 처음 배워 왔으면 냉차 파는 법도 알려 주고, 맡은 부탁이 있으면 거든다 */
export function shopBriefing(journey: Journey): readonly string[] {
  const { favor } = journey.morning;
  return [
    ...(SHOP_BRIEFINGS[journey.day - 1] ?? []),
    ...(isFirstTeaDay(journey) ? FIRST_TEA_BRIEFING : []),
    ...(favor ? [FAVORS[favor].briefing] : []),
  ];
}
