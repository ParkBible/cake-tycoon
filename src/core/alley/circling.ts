const FULL_TURN = Math.PI * 2;
/** 이보다 크게 꺾이면 원을 그린 것이 아니라 손을 되돌린 것이다. 좌우로 문질러서는 저어지지 않는다 */
const MAX_BEND = FULL_TURN / 3;

/** 손이 향하는 쪽(라디안)이 from에서 to로 꺾였으면 원을 몇 바퀴나 그린 셈인지. 반대쪽으로 돌면 음수다 */
export function turnsBetween(from: number, to: number): number {
  const bend = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return Math.abs(bend) > MAX_BEND ? 0 : bend / FULL_TURN;
}
