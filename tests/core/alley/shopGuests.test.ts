import { describe, expect, it } from 'vitest';
import { NEW_JOURNEY, finishErrand, type Journey } from '../../../src/core/alley/journey';
import { awayLooksOn, isFriendComing, neighborVisits } from '../../../src/core/alley/shopGuests';
import { MAX_HEARTS } from '../../../src/data/alley/neighbors';
import { HEART_PERKS, LOOKALIKES } from '../../../src/data/alley/shopGuests';
import { DAYS } from '../../../src/data/days';

const NOTHING = { gain: null, gift: null } as const;
const visitsOn = (day: number, journey: Partial<Journey> = {}) => {
  const plan = DAYS[day - 1];
  if (!plan) throw new Error(`${day}일차가 없다`);
  return neighborVisits({ ...NEW_JOURNEY, ...journey, day }, plan);
};
const namesOn = (day: number, journey?: Partial<Journey>) =>
  visitsOn(day, journey).map(({ neighbor }) => neighbor.name);

describe('케이크를 사러 오는 이웃', () => {
  it('찻집 단골은 그날 찻집에서 차를 우렸을 때만 따라온다', () => {
    expect(namesOn(1)).toEqual(['덕배']);
    const { morning } = finishErrand(NEW_JOURNEY, 'brew', NOTHING);
    expect(namesOn(1, { morning })).toEqual(['덕배', '아주머니']);
    expect(namesOn(3)).toEqual(['할아버지', '덕배']);
  });

  it('올 때마다 같은 케이크를 시키고, 딸기는 토핑을 파는 날부터 올린다', () => {
    const cake = { sheet: 'vanilla', cream: 'fresh' };
    expect(visitsOn(1)[0]?.order).toEqual({ ...cake, topping: null });
    expect(visitsOn(2)[0]?.order).toEqual({ ...cake, topping: null });
    expect(visitsOn(3)[1]?.order).toEqual({ ...cake, topping: 'strawberry' });
  });

  it('친한 만큼 오래 기다리고 팁을 더 주고, 말도 달라진다', () => {
    const [stranger] = visitsOn(2);
    const [friend] = visitsOn(2, { doneErrands: ['boxes'] });
    expect(stranger).toMatchObject({ patienceScale: 1, tipMultiplier: 1 });
    expect(friend).toMatchObject({
      patienceScale: 1 + HEART_PERKS.patience,
      tipMultiplier: 1 + HEART_PERKS.tip,
    });
    expect(friend?.neighbor.words).not.toEqual(stranger?.neighbor.words);
  });

  it('적어 둔 것보다 더 친해지면 가장 친할 때의 말을 한다', () => {
    const errands = { doneErrands: ['boxes', 'truck'] } as const;
    const [, two] = visitsOn(3, errands);
    const [, three] = visitsOn(3, { ...errands, keptFavors: ['ripe-strawberries'] });
    expect(three?.tipMultiplier).toBe(1 + MAX_HEARTS * HEART_PERKS.tip);
    expect(three?.neighbor.words).toEqual(two?.neighbor.words);
  });

  it('오기로 한 이웃과 닮은 사람은 모르는 손님으로 오지 않는다', () => {
    expect(awayLooksOn(NEW_JOURNEY, 1)).toEqual([...LOOKALIKES, 'relaxed']);
    expect(awayLooksOn(NEW_JOURNEY, 3)).toEqual([...LOOKALIKES, 'grandpa', 'relaxed']);
  });

  it('이미 친한 이웃이 오는 날인지 안다', () => {
    expect(isFriendComing({ ...NEW_JOURNEY, day: 2 })).toBe(false);
    expect(isFriendComing({ ...NEW_JOURNEY, day: 2, doneErrands: ['boxes'] })).toBe(true);
    // 할아버지는 이틀째에 안 온다
    expect(isFriendComing({ ...NEW_JOURNEY, day: 2, doneErrands: ['janggi'] })).toBe(false);
  });
});
