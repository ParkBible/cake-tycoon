import type { DayPlan } from '../../src/data/days';

/** 러시아워인 채로 문을 닫는 날인지 */
export function closesInRush({ durationMs, rushHours }: DayPlan): boolean {
  return rushHours.some((rush) => rush.startMs + rush.durationMs === durationMs);
}
