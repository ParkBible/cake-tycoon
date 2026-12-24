import { ALLEY_WIDTH, OFFSTAGE, PASSERBY } from '../../data/alley/street';
import type { Heading } from './walker';

/** 골목을 지나가는 이름 없는 동네 사람 */
export interface Passerby {
  readonly x: number;
  readonly heading: Heading;
  /** 민구를 보고 놀라 달아나는 중인지 */
  readonly isScared: boolean;
}

interface Threat {
  readonly minguX: number;
  readonly fearDistance: number;
}

/** 행인 모두가 한 걸음씩 간다. 같은 쪽으로 가는 사람끼리는 앞사람을 따라잡지 않아서, 겹친 채로 함께 걷지 않는다 */
export function passAllBy(
  people: readonly Passerby[],
  dtMs: number,
  threat: Threat,
): readonly Passerby[] {
  const moved = people.map((person) => passBy(person, dtMs, threat));
  return moved.map((person, index) => {
    const isBlocked = moved.some((other, otherIndex) => {
      if (otherIndex === index || other.heading !== person.heading) return false;
      const ahead = (other.x - person.x) * person.heading;
      // 똑같은 자리에 있으면 먼저 적힌 사람이 앞선다
      return ahead === 0 ? otherIndex < index : ahead > 0 && ahead < PASSERBY.gap;
    });
    return isBlocked ? { ...person, x: people[index]?.x ?? person.x } : person;
  });
}

/** 제 갈 길을 가다가 민구가 fearDistance 안으로 들어오면 반대쪽으로 뛴다 */
export function passBy(person: Passerby, dtMs: number, { minguX, fearDistance }: Threat): Passerby {
  const distance = Math.abs(person.x - minguX);
  const isScared = person.isScared ? distance < PASSERBY.calmDistance : distance < fearDistance;
  const away: Heading = person.x >= minguX ? 1 : -1;
  const heading = isScared ? away : person.heading;
  const speed = isScared ? PASSERBY.fleeSpeed : PASSERBY.walkSpeed;
  return { x: wrap(person.x + (heading * speed * dtMs) / 1000), heading, isScared };
}

/** 골목 끝을 넘어가면 반대쪽 끝에서 다시 들어온다 */
function wrap(x: number): number {
  if (x > ALLEY_WIDTH + OFFSTAGE) return -OFFSTAGE;
  return x < -OFFSTAGE ? ALLEY_WIDTH + OFFSTAGE : x;
}
