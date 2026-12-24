import { ALLEY_WIDTH, PASSERBY } from '../../data/alley/street';
import type { Heading } from './walker';

/** 골목을 지나가는 이름 없는 동네 사람 */
export interface Passerby {
  readonly x: number;
  readonly heading: Heading;
  /** 민구를 보고 놀라 달아나는 중인지 */
  readonly isScared: boolean;
}

/** 골목 끝에서 이만큼 더 나가면 안 보인다. 반대쪽 끝에서 다시 들어온다 */
const OFFSTAGE = 30;

/** 제 갈 길을 가다가 민구가 fearDistance 안으로 들어오면 반대쪽으로 뛴다 */
export function passBy(
  person: Passerby,
  dtMs: number,
  { minguX, fearDistance }: { readonly minguX: number; readonly fearDistance: number },
): Passerby {
  const distance = Math.abs(person.x - minguX);
  const isScared = person.isScared ? distance < PASSERBY.calmDistance : distance < fearDistance;
  const away: Heading = person.x >= minguX ? 1 : -1;
  const heading = isScared ? away : person.heading;
  const speed = isScared ? PASSERBY.fleeSpeed : PASSERBY.walkSpeed;
  return { x: wrap(person.x + (heading * speed * dtMs) / 1000), heading, isScared };
}

function wrap(x: number): number {
  if (x > ALLEY_WIDTH + OFFSTAGE) return -OFFSTAGE;
  return x < -OFFSTAGE ? ALLEY_WIDTH + OFFSTAGE : x;
}
