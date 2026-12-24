import { ELBOW_ROOM, TALK_DISTANCE, WALK_RANGE } from '../../data/alley/street';

// 골목에 선 사람들이 겹쳐 보이지 않게 빈자리를 찾는다. takenXs는 이미 누가 서 있는 자리들이다

export function isRoomy(x: number, takenXs: readonly number[]): boolean {
  return takenXs.every((taken) => Math.abs(taken - x) >= ELBOW_ROOM);
}

/** x에 있는 사람에게 말을 걸 때 설 자리. 오던 쪽 옆에 서고, 거기 다른 사람이 있으면 반대쪽으로 돌아가 선다 */
export function besideX(x: number, fromX: number, takenXs: readonly number[]): number {
  const near = x + (fromX > x ? TALK_DISTANCE : -TALK_DISTANCE);
  const far = 2 * x - near;
  return !isRoomy(near, takenXs) && isRoomy(far, takenXs) ? far : near;
}

/** 멈춰 선 자리가 누구와 겹치면 비켜설 가장 가까운 빈자리. 안 겹치거나 비킬 데가 없으면 null */
export function asideX(x: number, takenXs: readonly number[]): number | null {
  if (isRoomy(x, takenXs)) return null;
  const [nearest] = takenXs
    .flatMap((taken) => [taken - ELBOW_ROOM, taken + ELBOW_ROOM])
    .filter((free) => free >= WALK_RANGE.min && free <= WALK_RANGE.max && isRoomy(free, takenXs))
    .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
  return nearest ?? null;
}
