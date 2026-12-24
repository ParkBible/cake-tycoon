import { FIRST_TEA_BRIEFING, SHOP_BRIEFINGS } from '../../data/alley/shopTalk';
import { isFirstTeaDay, type Journey } from './journey';

/** 문을 열기 전에 새미가 하는 말. 아침에 차를 처음 배워 왔으면 냉차 파는 법도 알려 준다 */
export function shopBriefing(journey: Journey): readonly string[] {
  const briefing = SHOP_BRIEFINGS[journey.day - 1] ?? [];
  return isFirstTeaDay(journey) ? [...briefing, ...FIRST_TEA_BRIEFING] : briefing;
}
