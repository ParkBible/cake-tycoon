import { ALLEY_WIDTH, OFFSTAGE, PASSERBY } from '../../data/alley/street';
import type { Heading } from './walker';

const STEP_MS = 50;

/** 골목을 지나가는 이름 없는 동네 사람 */
export interface Passerby {
  readonly x: number;
  readonly heading: Heading;
  /** 민구를 보고 놀라 달아나는 중인지 */
  readonly isScared: boolean;
  /** 앞사람이 비킬 때까지 서서 기다리면 false */
  readonly isWalking: boolean;
}

export interface Threat {
  readonly minguX: number;
  /** 이 안으로 들어오면 놀라서 뛴다 */
  readonly fearDistance: number;
  /** 놀란 사람은 이만큼 멀어져야 다시 제 걸음으로 걷는다 */
  readonly calmDistance: number;
}

/**
 * 행인 모두가 한 걸음씩 간다. 제 갈 길을 가다가 민구가 fearDistance 안으로 들어오면 반대쪽으로 뛴다.
 * 같은 쪽으로 가는 앞사람은 앞지르지 않아서, 겹친 채로 함께 걷지 않는다
 */
export function passAllBy(
  people: readonly Passerby[],
  dtMs: number,
  threat: Threat,
): readonly Passerby[] {
  const alert = people.map((person) => watchMingu(person, threat));
  const startled = alert.map((person, index) => {
    const isNudged = alert.some((other, otherIndex) => {
      return other.isScared && leadOver(alert, otherIndex, index) <= PASSERBY.nudgeDistance;
    });
    return isNudged ? { ...person, isScared: true } : person;
  });
  return startled.map((person, index) => {
    const leads = startled.map((_, otherIndex) => leadOver(startled, index, otherIndex));
    const room = Math.max(0, Math.min(...leads) - PASSERBY.gap);
    const speed = person.isScared ? PASSERBY.fleeSpeed : PASSERBY.walkSpeed;
    const stride = Math.min(room, (speed * dtMs) / 1000);
    return { ...person, x: wrap(person.x + person.heading * stride), isWalking: stride > 0 };
  });
}

/** ms가 한꺼번에 흐른 것으로 친다 */
export function passFor(
  people: readonly Passerby[],
  ms: number,
  threat: Threat,
): readonly Passerby[] {
  let now = people;
  // 한 걸음에 다 가면 민구를 지나치고도 못 알아보니 잘게 나눠 걷는다
  for (let left = ms; left > 0; left -= STEP_MS)
    now = passAllBy(now, Math.min(left, STEP_MS), threat);
  return now;
}

function watchMingu(person: Passerby, { minguX, fearDistance, calmDistance }: Threat): Passerby {
  const distance = Math.abs(person.x - minguX);
  const isScared = distance < (person.isScared ? calmDistance : fearDistance);
  const away: Heading = person.x >= minguX ? 1 : -1;
  return { ...person, isScared, heading: isScared ? away : person.heading };
}

/** 같은 쪽으로 가는 other가 얼마나 앞서 있는지. 뒤에 있거나 반대쪽으로 가면 길을 막지 않으니 Infinity */
function leadOver(people: readonly Passerby[], index: number, otherIndex: number): number {
  const person = people[index];
  const other = people[otherIndex];
  if (!person || !other || person.heading !== other.heading) return Infinity;
  const lead = (other.x - person.x) * person.heading;
  // 똑같은 자리에 있으면 먼저 적힌 사람이 앞선다
  return lead > 0 || (lead === 0 && otherIndex < index) ? lead : Infinity;
}

/** 골목 끝을 넘어가면 반대쪽 끝에서 다시 들어온다 */
function wrap(x: number): number {
  if (x > ALLEY_WIDTH + OFFSTAGE) return -OFFSTAGE;
  return x < -OFFSTAGE ? ALLEY_WIDTH + OFFSTAGE : x;
}
