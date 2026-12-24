import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  finishErrand,
  finishMainStory,
  type Journey,
} from '../../../src/core/alley/journey';
import { Stroll, isMorningOver, type StrollTarget } from '../../../src/core/alley/stroll';
import { ERRANDS, ERRAND_IDS, type ErrandId } from '../../../src/data/alley/errands';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { RESIDENT_XS } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES, TALK_DISTANCE, WALK_RANGE } from '../../../src/data/alley/street';

const STEP_MS = 1000 / 60;
const NOTHING = { gain: null, gift: null } as const;
/** 메인 이야기까지 다 들은 뒤의 아침 */
const toldOn = (day: number, journey: Journey = NEW_JOURNEY): Journey =>
  finishMainStory({ ...journey, day });
const errand = (id: ErrandId): StrollTarget => ({ kind: 'errand', id });
const DOOR: StrollTarget = { kind: 'door' };

function run(stroll: Stroll, ms: number): void {
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) stroll.update(STEP_MS);
}

/** 하던 일이 끝날 때까지 대사를 넘기고, 첫 번째 것을 고르고, 놀이를 한다 */
function playThrough(stroll: Stroll): void {
  for (let frame = 0; frame < 60 * 120; frame++) {
    const { activity } = stroll;
    if (activity.kind === 'free' && !stroll.mingu.isWalking && frame > 1) return;
    if (activity.kind === 'prepare') return;
    if (activity.kind === 'talk') stroll.finishTalk();
    if (activity.kind === 'choose') stroll.choose(0);
    if (frame % 10 === 0) stroll.press();
    stroll.update(STEP_MS);
  }
  throw new Error('2분이 지나도 끝나지 않는다');
}

describe('아침 산책', () => {
  it('첫날에는 새미가 먼저 말을 걸고, 이야기를 듣는 동안에는 마음대로 못 걷는다', () => {
    const stroll = new Stroll(NEW_JOURNEY);
    expect(stroll.activity.kind).toBe('talk');
    const { x } = stroll.mingu;
    stroll.walkTo(500);
    run(stroll, 500);
    expect(stroll.mingu.x).toBe(x);
  });

  it('메인 이야기 속 걷기는 둘이 나란히 가서 다 닿으면 다음 말이 나온다', () => {
    const stroll = new Stroll(NEW_JOURNEY);
    stroll.finishTalk();
    expect(stroll.activity.kind).toBe('walk');
    run(stroll, 3000);
    expect(stroll.activity.kind).toBe('talk');
    expect(stroll.mingu.x).toBe(ALLEY_PLACES.truck);
    expect(stroll.castNow.get('saemi')?.x).toBe(ALLEY_PLACES.truck + TALK_DISTANCE);
  });

  it.each([1, 2, 3])('%i일차 메인 이야기를 끝까지 듣고 나면 동네 일을 할 수 있다', (day) => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day });
    if (day > 1) stroll.approach({ kind: 'main' });
    playThrough(stroll);
    expect(stroll.journey.morning.isMainDone).toBe(true);
    expect(stroll.spots.some(({ mark }) => mark === 'main')).toBe(false);
    expect(stroll.spots.some(({ mark }) => mark === 'errand')).toBe(true);
  });

  it('볼일을 마친 사람은 골목을 떠나고, 새미는 가게 앞에 남는다', () => {
    const second = new Stroll({ ...NEW_JOURNEY, day: 2 });
    second.approach({ kind: 'main' });
    playThrough(second);
    run(second, 10_000);
    expect(second.castNow.has('sundeok')).toBe(false);

    const first = new Stroll(NEW_JOURNEY);
    playThrough(first);
    run(first, 10_000);
    expect(first.castNow.get('saemi')?.isWalking).toBe(false);
  });

  it('할머니의 짐은 걷는 동안 민구가 들고, 헤어질 때 돌려준다', () => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day: 2 });
    expect(stroll.bundleHolder).toBe('sundeok');
    stroll.approach({ kind: 'main' });
    run(stroll, 3000);
    stroll.finishTalk();
    expect(stroll.activity.kind).toBe('walk');
    expect(stroll.bundleHolder).toBe('mingu');
    while (stroll.mingu.x !== ALLEY_PLACES.bakery) {
      stroll.finishTalk();
      run(stroll, 100);
    }
    run(stroll, 2000);
    expect(stroll.activity.kind).toBe('talk');
    expect(stroll.bundleHolder).toBe('sundeok');
  });

  it('메인 이야기를 안 듣고 문을 열려고 하면 먼저 들으러 간다', () => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day: 3 });
    stroll.approach(DOOR);
    run(stroll, 3000);
    expect(stroll.activity.kind).toBe('talk');
    expect(stroll.journey.morning.isMainDone).toBe(false);
  });

  it('이야기를 들은 뒤에는 언제든 문 앞에서 장사를 준비하고, 다시 돌아설 수 있다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(DOOR);
    run(stroll, 100);
    expect(stroll.activity.kind).toBe('prepare');
    stroll.stopPreparing();
    stroll.walkTo(300);
    run(stroll, 3000);
    expect(stroll.mingu.x).toBe(300);
  });

  it.each(ERRAND_IDS)('%s: 걸어가서 시작하면 끝까지 할 수 있고 받은 것이 적힌다', (id) => {
    const strong = { stamina: 9, dexterity: 9, kindness: 9 };
    const stroll = new Stroll(toldOn(LAST_ALLEY_DAY, { ...NEW_JOURNEY, abilities: strong }));
    stroll.approach(errand(id));
    playThrough(stroll);
    expect(stroll.journey.morning.errands).toEqual([id]);
    const [outcome] = ERRANDS[id].outcomes;
    const rewards = stroll.drainEvents().filter(({ type }) => type === 'rewarded');
    expect(rewards).toEqual([{ type: 'rewarded', gain: outcome?.gain, gift: outcome?.gift }]);
  });

  it('문을 열러 돌아갈 때는 골목 끝에서도 5초 안에 오고, 친해진 보리도 함께 온다', () => {
    const friend = new Stroll({ ...toldOn(3), doneErrands: ['bori'] });
    friend.walkTo(ALLEY_PLACES.bakery);
    run(friend, 12_000);
    friend.approach(DOOR);
    run(friend, 5000);
    expect(friend.activity.kind).toBe('prepare');
    const boriX = friend.castNow.get('bori')?.x ?? Infinity;
    expect(Math.abs(boriX - friend.mingu.x)).toBeLessThan(60);
  });

  it('능력치가 모자란 일은 무엇이 모자란지만 알려 주고 횟수를 쓰지 않는다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(errand('sign'));
    run(stroll, 6000);
    const { activity } = stroll;
    if (activity.kind !== 'talk') throw new Error('말이 나오지 않았다');
    expect(activity.lines.at(-1)?.text).toContain('손재주 3');
    playThrough(stroll);
    expect(stroll.journey).toEqual(toldOn(1));
  });

  it('이웃을 누르면 부탁이 있을 때는 부탁을, 없을 때는 그냥 말을 나눈다', () => {
    const spotAt = (stroll: Stroll) => stroll.spots.find(({ x }) => x === RESIDENT_XS.deokbae);
    const before = new Stroll(toldOn(1));
    expect(spotAt(before)).toMatchObject({ target: errand('boxes'), mark: 'errand' });
    const after = new Stroll(finishErrand(toldOn(1), 'boxes', NOTHING));
    const chat = spotAt(after);
    expect(chat).toMatchObject({ target: { kind: 'chat', id: 'deokbae' }, mark: null });
    if (chat) after.approach(chat.target);
    playThrough(after);
    expect(after.journey.morning.errands).toEqual(['boxes']);
  });

  it('가까이 있는 것에만 말을 걸 수 있고, 다른 데로 걸으면 걸려던 말을 잊는다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.walkTo(390);
    run(stroll, 4000);
    stroll.interact();
    run(stroll, 1000);
    expect(stroll.activity.kind).toBe('free');

    stroll.approach(errand('boxes'));
    stroll.walkTo(390);
    run(stroll, 3000);
    expect(stroll.activity.kind).toBe('free');
  });

  it('보리는 처음에는 다가가면 짖고, 친해지면 졸졸 따라온다', () => {
    const stranger = new Stroll(toldOn(1));
    stranger.walkTo(610);
    run(stranger, 8000);
    expect(stranger.isBoriBarking).toBe(true);
    expect(stranger.drainEvents().filter(({ type }) => type === 'barked')).toHaveLength(1);

    const kind = { ...NEW_JOURNEY.abilities, kindness: 2 };
    const friend = new Stroll(
      finishErrand(toldOn(1, { ...NEW_JOURNEY, abilities: kind }), 'bori', NOTHING),
    );
    friend.walkTo(700);
    run(friend, 10_000);
    const bori = friend.castNow.get('bori');
    expect(friend.isBoriBarking).toBe(false);
    expect(Math.abs((bori?.x ?? 0) - friend.mingu.x)).toBeLessThan(TALK_DISTANCE * 2);
  });

  /** 이보다 가까우면 몸이 포개져 보인다 */
  const BODY_WIDTH = 24;
  /** 민구와, 자리를 지키고 선 이웃 가운데 가장 가까운 거리 */
  const crowdOf = (stroll: Stroll): number => {
    const xs = [stroll.mingu.x, ...[...stroll.castNow.values()].map(({ x }) => x)];
    const sorted = xs.sort((a, b) => a - b);
    return Math.min(...sorted.slice(1).map((x, index) => x - (sorted[index] ?? 0)));
  };

  it.each([1, 2, 3])('%i일차 메인 이야기를 하는 동안 서 있는 사람들이 겹치지 않는다', (day) => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day });
    if (day > 1) stroll.approach({ kind: 'main' });
    while (!stroll.journey.morning.isMainDone) {
      stroll.update(STEP_MS);
      if (stroll.activity.kind !== 'talk') continue;
      expect(crowdOf(stroll)).toBeGreaterThanOrEqual(BODY_WIDTH);
      stroll.finishTalk();
    }
  });

  it.each(ERRAND_IDS)('%s: 어느 쪽에서 와도 다른 이웃과 겹쳐 서지 않는다', (id) => {
    for (const fromX of [WALK_RANGE.min, WALK_RANGE.max]) {
      const stroll = new Stroll(toldOn(LAST_ALLEY_DAY));
      stroll.walkTo(fromX);
      run(stroll, 12_000);
      stroll.approach(errand(id));
      while (stroll.activity.kind === 'free') stroll.update(STEP_MS);
      expect(crowdOf(stroll)).toBeGreaterThanOrEqual(BODY_WIDTH);
    }
  });

  it('행인을 몰고 다녀도 두 사람이 겹친 채로 함께 걷지 않는다', () => {
    const stroll = new Stroll(toldOn(1));
    const togetherMs = new Map<string, number>();
    let longestMs = 0;
    for (const goal of [850, 160, 850, 160]) {
      stroll.walkTo(goal);
      for (let elapsed = 0; elapsed < 11_000; elapsed += STEP_MS) {
        stroll.update(STEP_MS);
        stroll.passersby.forEach((a, i) =>
          stroll.passersby.slice(i + 1).forEach((b, j) => {
            const isTogether = Math.abs(a.x - b.x) < BODY_WIDTH;
            const ms = isTogether ? (togetherMs.get(`${i}-${j}`) ?? 0) + STEP_MS : 0;
            togetherMs.set(`${i}-${j}`, ms);
            longestMs = Math.max(longestMs, ms);
          }),
        );
      }
    }
    // 마주 오다가 스쳐 지나가는 시간은 봐준다
    expect(longestMs).toBeLessThan(2000);
  });

  it('세 번 다 도왔거나 할 수 있는 일이 없으면 아침이 끝난다', () => {
    expect(isMorningOver(NEW_JOURNEY)).toBe(false);
    expect(isMorningOver(toldOn(1))).toBe(false);
    const helped = (['boxes', 'button', 'kitten'] as const).reduce(
      (journey, id) => finishErrand(journey, id, NOTHING),
      toldOn(1),
    );
    expect(isMorningOver(helped)).toBe(true);
  });
});
