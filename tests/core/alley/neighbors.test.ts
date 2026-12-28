import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  earningsWhenSkipped,
  finishErrand,
  finishMainStory,
  nextMorning,
  type Journey,
} from '../../../src/core/alley/journey';
import {
  acceptFavor,
  asFriend,
  callerToday,
  closestFriend,
  farewellFrom,
  favorFrom,
  finishHeartTalk,
  hasHeartTalk,
  hasUnheardFavor,
  hearFavor,
  heartsOf,
  openFavors,
  recordShop,
  skipShop,
} from '../../../src/core/alley/neighbors';
import { starsFor } from '../../../src/core/scoring';
import { FAREWELLS } from '../../../src/data/alley/farewells';
import { CALLERS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { MAX_HEARTS } from '../../../src/data/alley/neighbors';
import { DAYS } from '../../../src/data/days';

const NOTHING = { gain: null, gift: null } as const;
const FAVOR_DAY = 3;
const beforeStory: Journey = { ...NEW_JOURNEY, day: FAVOR_DAY };
const afterStory = finishMainStory(beforeStory);
/** 장사를 마친 결과 가운데 이웃이 아는 것만 */
const shopWith = (isDone: boolean) => ({ favor: { isDone, reward: 25 }, stars: 2 }) as const;

describe('이웃의 하트', () => {
  it('처음에는 비어 있고, 도와줄 때마다 하나씩 찬다', () => {
    expect(heartsOf(NEW_JOURNEY, 'deokbae')).toBe(0);
    const helped = finishErrand(NEW_JOURNEY, 'boxes', NOTHING);
    expect(heartsOf(helped, 'deokbae')).toBe(1);
    expect(heartsOf(helped, 'tea-grandpa')).toBe(0);
  });

  it('날마다 할 수 있는 차 우리기로는 차지 않는다', () => {
    const brewed = finishErrand(NEW_JOURNEY, 'brew', NOTHING);
    expect(heartsOf(brewed, 'tea-grandpa')).toBe(0);
  });

  it('할머니의 하트는 함께 걷는 날의 메인 이야기를 마치면 차고, 그 뒤로도 그대로다', () => {
    const secondDay: Journey = { ...NEW_JOURNEY, day: 2 };
    expect(heartsOf(secondDay, 'sundeok')).toBe(0);
    const walked = finishMainStory(secondDay);
    expect(heartsOf(walked, 'sundeok')).toBe(1);
    expect(heartsOf(nextMorning(walked), 'sundeok')).toBe(1);
  });

  it('부탁을 들어줘도 차고, 아무리 많이 도와도 세 개까지다', () => {
    const kept: Journey = { ...NEW_JOURNEY, keptFavors: ['ripe-strawberries'] };
    expect(heartsOf(kept, 'deokbae')).toBe(1);
    const full: Journey = {
      ...kept,
      doneErrands: ['boxes', 'truck'],
      keptFavors: ['ripe-strawberries', 'ripe-strawberries'],
    };
    expect(heartsOf(full, 'deokbae')).toBe(MAX_HEARTS);
  });

  it('하트를 주고받는 이웃만 알아본다', () => {
    expect(asFriend('deokbae')).toBe('deokbae');
    expect(asFriend('saemi')).toBeNull();
    expect(asFriend(null)).toBeNull();
  });
});

describe('가장 친해진 이웃', () => {
  const lastEvening: Journey = { ...NEW_JOURNEY, day: 4 };

  it('하트가 가장 많이 찬 이웃이고, 아무도 안 도왔으면 함께 걸은 할머니다', () => {
    expect(closestFriend(lastEvening)).toBe('sundeok');
    expect(closestFriend({ ...lastEvening, doneErrands: ['janggi', 'sign'] })).toBe('tea-grandpa');
  });

  it('똑같이 친하면 부탁을 들어준 이웃이 먼저고, 그것도 같으면 적힌 차례다', () => {
    const doneErrands = ['boxes', 'janggi'] as const;
    expect(closestFriend({ ...lastEvening, doneErrands })).toBe('deokbae');
    const kept: Journey = { ...lastEvening, doneErrands: ['boxes', 'truck', 'janggi'] };
    expect(closestFriend({ ...kept, keptFavors: ['empty-chairs'] })).toBe('tea-grandpa');
  });

  it('부탁을 들어준 이웃은 그 이야기를 이어서 인사한다', () => {
    const { kept, usual } = FAREWELLS.sundeok;
    expect(farewellFrom(lastEvening, 'sundeok')).toBe(usual);
    expect(farewellFrom({ ...lastEvening, keptFavors: ['seven-in-a-row'] }, 'sundeok')).toBe(kept);
    expect(farewellFrom({ ...lastEvening, keptFavors: ['empty-chairs'] }, 'sundeok')).toBe(usual);
  });
});

describe('이웃의 부탁', () => {
  it('그날 메인 이야기를 마쳐야 들을 수 있다', () => {
    expect(openFavors(beforeStory)).toEqual([]);
    expect(openFavors(afterStory)).toEqual(FAVOR_IDS);
    expect(openFavors(finishMainStory({ ...NEW_JOURNEY, day: 2 }))).toEqual([]);
    expect(favorFrom(afterStory, 'sundeok')).toBe('seven-in-a-row');
  });

  it('하나를 맡으면 다른 부탁은 못 맡고, 맡은 것을 바꿀 수도 없다', () => {
    const promised = acceptFavor(afterStory, 'empty-chairs');
    expect(promised.morning.favor).toBe('empty-chairs');
    expect(openFavors(promised)).toEqual([]);
    expect(acceptFavor(promised, 'seven-in-a-row')).toBe(promised);
    // 맡을 수 없게 됐어도 누구의 부탁이었는지는 안다
    expect(favorFrom(promised, 'sundeok')).toBe('seven-in-a-row');
  });

  it('아직 들을 수 없는 부탁은 맡아지지 않는다', () => {
    expect(acceptFavor(beforeStory, 'empty-chairs')).toBe(beforeStory);
  });

  it('들어 본 부탁은 한 번만 적고, 다 들어 봐야 안 들은 부탁이 없다', () => {
    const once = hearFavor(afterStory, 'empty-chairs');
    expect(hearFavor(once, 'empty-chairs')).toBe(once);
    expect(hasUnheardFavor(once)).toBe(true);
    expect(hasUnheardFavor(FAVOR_IDS.reduce(hearFavor, afterStory))).toBe(false);
    expect(hasUnheardFavor(acceptFavor(once, 'empty-chairs'))).toBe(false);
  });

  it('장사하며 지킨 부탁만 적히고, 그 이웃의 하트가 찬다', () => {
    const promised = acceptFavor(afterStory, 'empty-chairs');
    const kept = recordShop(promised, shopWith(true));
    expect(kept.keptFavors).toEqual(['empty-chairs']);
    expect(heartsOf(kept, 'tea-grandpa')).toBe(heartsOf(promised, 'tea-grandpa') + 1);
    expect(recordShop(promised, shopWith(false)).keptFavors).toEqual([]);
  });

  it('같은 날 장사를 다시 하면 마지막 결과만 남고, 두 번 적히지 않는다', () => {
    const earlier: Journey = { ...afterStory, keptFavors: ['seven-in-a-row'] };
    const kept = recordShop(acceptFavor(earlier, 'empty-chairs'), shopWith(true));
    expect(recordShop(kept, shopWith(true))).toEqual(kept);
    expect(recordShop(kept, shopWith(false)).keptFavors).toEqual(['seven-in-a-row']);
  });

  it('딴 별은 부탁을 안 맡은 날에도 적히고, 다음 날 아침까지 남는다', () => {
    const sold = recordShop(afterStory, { favor: null, stars: 3 });
    expect(sold).toEqual({ ...afterStory, lastStars: 3 });
    expect(nextMorning(sold).lastStars).toBe(3);
    expect(recordShop(sold, { favor: null, stars: 0 }).lastStars).toBe(0);
  });

  it('장사를 건너뛰면 첫 목표만큼 번 것으로 쳐서 별도 하나다', () => {
    for (let day = 1; day <= LAST_ALLEY_DAY; day++) {
      const journey: Journey = { ...NEW_JOURNEY, day, lastStars: 3 };
      const goals = DAYS[day - 1]?.goals;
      if (!goals) throw new Error(`${day}일차의 목표가 없다`);
      expect(skipShop(journey).lastStars).toBe(1);
      expect(starsFor(earningsWhenSkipped(journey), goals)).toBe(1);
    }
  });

  it('장사를 건너뛰면 맡은 부탁은 없던 일이 되고, 다음 날에도 남지 않는다', () => {
    const skipped = skipShop(acceptFavor(afterStory, 'empty-chairs'));
    expect(skipped.morning.favor).toBeNull();
    expect(skipped.keptFavors).toEqual([]);
    const later = nextMorning(acceptFavor(afterStory, 'empty-chairs'));
    expect(later.morning).toMatchObject({ favor: null, heardFavors: [] });
  });
});

describe('친해진 이웃의 속 이야기', () => {
  const friend: Journey = { ...NEW_JOURNEY, day: 2, doneErrands: ['boxes'] };

  it('하트가 하나라도 차고 둘째 날이 되어야 들을 수 있다', () => {
    expect(hasHeartTalk({ ...friend, day: 1 }, 'deokbae')).toBe(false);
    expect(hasHeartTalk({ ...friend, doneErrands: [] }, 'deokbae')).toBe(false);
    expect(hasHeartTalk(friend, 'deokbae')).toBe(true);
  });

  it('한 번 들으면 다시 나오지 않는다', () => {
    const heard = finishHeartTalk(friend, 'deokbae');
    expect(heard.heartTalks).toEqual(['deokbae']);
    expect(hasHeartTalk(heard, 'deokbae')).toBe(false);
    expect(finishHeartTalk(heard, 'deokbae')).toBe(heard);
  });

  it('할머니는 하트가 차도 아직 속 이야기를 하지 않는다', () => {
    const walked = finishMainStory({ ...NEW_JOURNEY, day: 2 });
    expect(heartsOf(walked, 'sundeok')).toBeGreaterThan(0);
    expect(hasHeartTalk(walked, 'sundeok')).toBe(false);
  });
});

describe('볼일이 있어 나오는 이웃', () => {
  it('그날 메인 이야기를 마친 뒤에만 나온다', () => {
    const [caller] = CALLERS;
    expect(caller?.day).toBe(FAVOR_DAY);
    expect(callerToday(beforeStory)).toBeNull();
    expect(callerToday(afterStory)).toBe(caller);
    expect(callerToday(finishMainStory(NEW_JOURNEY))).toBeNull();
  });
});
