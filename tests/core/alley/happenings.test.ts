import { describe, expect, it } from 'vitest';
import {
  eventFor,
  isBoriFriend,
  nthOrLast,
  waitingStory,
} from '../../../src/core/alley/happenings';
import {
  NEW_JOURNEY,
  finishErrand,
  finishMainStory,
  finishPrep,
  type Journey,
} from '../../../src/core/alley/journey';
import { acceptFavor, finishHeartTalk, hearFavor } from '../../../src/core/alley/neighbors';
import { ERRANDS } from '../../../src/data/alley/errands';
import {
  CALLERS,
  FAVORS,
  HELP_INSTEAD_LABEL,
  LATER_LABELS,
  ONE_FAVOR_NOTE,
} from '../../../src/data/alley/favors';
import { HEART_TALKS } from '../../../src/data/alley/heartTalks';
import { KITCHEN_TALK, PREP_STORIES } from '../../../src/data/alley/kitchen';
import { LAST_ALLEY_DAY, MAIN_STORIES } from '../../../src/data/alley/mainStories';
import { RUMORS, RUMOR_IDS } from '../../../src/data/alley/rumors';
import { say } from '../../../src/data/alley/script';
import { BORI_FRIEND_TALK, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import { BREW_STORIES, TEAHOUSE_TALK } from '../../../src/data/alley/teahouse';
import { linesIn } from '../../support/alleyScript';

const NOTHING = { gain: null, gift: null } as const;
const brewedTimes = (brewCount: number): Journey => ({ ...NEW_JOURNEY, brewCount });

describe('누르면 벌어지는 이야기', () => {
  it('메인 이야기는 하루에 한 번만 기다리고 있다', () => {
    expect(waitingStory(NEW_JOURNEY)).toBe(MAIN_STORIES[0]);
    expect(eventFor({ kind: 'main' }, NEW_JOURNEY)?.opening).toBe(MAIN_STORIES[0]?.steps);
    const told = finishMainStory(NEW_JOURNEY);
    expect(waitingStory(told)).toBe(null);
    expect(eventFor({ kind: 'main' }, told)).toBe(null);
  });

  it('아침부터 들을 수 있는 소문은 그날 첫인사에 이어지고, 메인 이야기 뒤의 소문은 바로 시작한다', () => {
    for (const id of RUMOR_IDS) {
      const { day, isAfterMain, from, lines } = RUMORS[id];
      const greeting = isAfterMain ? [] : TEAHOUSE_TALK[from][day - 1];
      const told = finishMainStory({ ...NEW_JOURNEY, day });
      expect(eventFor({ kind: 'rumor', id }, told)?.opening).toEqual([
        say(...(greeting ?? []), ...lines),
      ]);
      expect(greeting?.length === 0).toBe(isAfterMain);
      const beforeMain = eventFor({ kind: 'rumor', id }, { ...NEW_JOURNEY, day });
      expect(beforeMain === null).toBe(isAfterMain);
    }
  });

  it('차 우리기는 할 때마다 이야기가 달라지고, 다 떨어지면 마지막 것을 되풀이한다', () => {
    const storyAt = (count: number) => eventFor({ kind: 'errand', id: 'brew' }, brewedTimes(count));
    expect(storyAt(0)).toBe(BREW_STORIES[0]);
    expect(storyAt(1)).toBe(BREW_STORIES[1]);
    expect(storyAt(BREW_STORIES.length + 5)).toBe(BREW_STORIES.at(-1));
  });

  it('할머니가 나와 있는 동안에는 화분을 붙여도 위층 커튼이 흔들리지 않는다', () => {
    const potOn = (journey: Journey) =>
      linesIn(eventFor({ kind: 'errand', id: 'pot' }, journey)?.outcomes[0]?.steps ?? []);
    const beforeStory: Journey = { ...NEW_JOURNEY, day: 3 };
    const textOf = (journey: Journey) => potOn(journey).map(({ text }) => text);
    expect(textOf(beforeStory).join()).toContain('커튼');
    expect(textOf(finishMainStory(beforeStory)).join()).not.toContain('커튼');
    expect(potOn(finishMainStory(beforeStory)).map(({ speaker }) => speaker)).toContain('sundeok');
  });

  it('다른 동네 일은 적어 둔 이야기 그대로다', () => {
    expect(eventFor({ kind: 'errand', id: 'boxes' }, NEW_JOURNEY)).toBe(ERRANDS.boxes);
  });

  it('아직 못 하는 일을 누르면 무엇을 얼마나 키워야 하는지 알려 준다', () => {
    const locked = JSON.stringify(eventFor({ kind: 'errand', id: 'sign' }, NEW_JOURNEY));
    expect(locked).toContain('손재주 3부터 할 수 있다. (지금 1)');
  });

  it('이미 끝낸 일은 다시 벌어지지 않는다', () => {
    const done = finishErrand(NEW_JOURNEY, 'boxes', NOTHING);
    expect(eventFor({ kind: 'errand', id: 'boxes' }, done)).toBe(null);
  });

  it('보리와 친해지면 보리가 다르게 군다', () => {
    const friend: Journey = { ...NEW_JOURNEY, doneErrands: ['bori'] };
    expect(isBoriFriend(NEW_JOURNEY)).toBe(false);
    expect(isBoriFriend(friend)).toBe(true);
    expect(eventFor({ kind: 'chat', id: 'bori' }, NEW_JOURNEY)?.opening).toEqual([
      say(...(SMALL_TALK.bori[0] ?? [])),
    ]);
    expect(eventFor({ kind: 'chat', id: 'bori' }, friend)?.opening).toEqual([
      say(...BORI_FRIEND_TALK),
    ]);
  });

  it('찻집 단골의 말은 날마다 다르고, 적어 둔 날이 지나면 할 말이 없다', () => {
    const talkOn = (day: number) =>
      eventFor({ kind: 'guest', id: 'auntie' }, { ...NEW_JOURNEY, day });
    expect(talkOn(1)?.opening).toEqual([say(...(TEAHOUSE_TALK.auntie[0] ?? []))]);
    expect(talkOn(2)?.opening).not.toEqual(talkOn(1)?.opening);
    expect(talkOn(LAST_ALLEY_DAY + 1)).toBe(null);
  });

  describe('부탁하는 이웃', () => {
    const morning = finishMainStory({ ...NEW_JOURNEY, day: 3 });
    const { request, reminder, cheer, tooLate, favor } = FAVORS['empty-chairs'];
    const favorEvent = (journey: Journey) =>
      eventFor({ kind: 'favor', id: 'empty-chairs' }, journey);
    const labelsOf = (journey: Journey) => favorEvent(journey)?.outcomes.map(({ label }) => label);
    const chatWith = (id: 'tea-grandpa' | 'deokbae' | 'sundeok', journey: Journey) =>
      eventFor({ kind: 'chat', id }, journey)?.opening;

    it('처음에는 사정을 다 듣고, 하루에 하나만 맡을 수 있다는 것도 알게 된다', () => {
      expect(favorEvent(morning)?.opening).toEqual([say(...request, ONE_FAVOR_NOTE)]);
      const heardAnother = hearFavor(morning, 'ripe-strawberries');
      expect(favorEvent(heardAnother)?.opening).toEqual([say(...request)]);
      expect(labelsOf(morning)).toEqual([
        expect.stringContaining(`+${favor.reward}`),
        LATER_LABELS.first,
      ]);
    });

    it('미룬 부탁은 짧게 다시 묻기만 한다', () => {
      const heard = hearFavor(morning, 'empty-chairs');
      expect(favorEvent(heard)?.opening).toEqual([say(...reminder)]);
      expect(labelsOf(heard)?.at(-1)).toBe(LATER_LABELS.again);
    });

    it('다시 물을 때 그 이웃에게 도울 일이 있으면 그 일을 대신 고를 수 있다', () => {
      const heard = hearFavor(morning, 'empty-chairs');
      const helps = favorEvent(heard)?.outcomes.filter(({ errand }) => errand);
      expect(helps).toEqual([
        expect.objectContaining({ label: HELP_INSTEAD_LABEL, errand: 'janggi' }),
      ]);
      expect(labelsOf(heard)).toHaveLength(3);
      const played = { ...heard, doneErrands: ['janggi', 'sign'] } as const;
      expect(labelsOf(played)).not.toContain(HELP_INSTEAD_LABEL);
      expect(labelsOf(morning)).not.toContain(HELP_INSTEAD_LABEL);
    });

    it('맡겠다고 할 때만 부탁이 결과에 남는다', () => {
      expect(favorEvent(morning)?.outcomes.map(({ favor: id }) => id)).toEqual([
        'empty-chairs',
        undefined,
      ]);
    });

    it('맡은 뒤에는 맡긴 이웃이 응원하고, 다른 이웃은 한발 늦었다고 한다', () => {
      const promised = acceptFavor(morning, 'empty-chairs');
      const talkOf = (id: 'tea-grandpa' | 'deokbae') => SMALL_TALK[id][2] ?? [];
      expect(favorEvent(promised)).toBeNull();
      expect(chatWith('tea-grandpa', promised)).toEqual([say(...cheer, ...talkOf('tea-grandpa'))]);
      expect(chatWith('deokbae', promised)).toEqual([
        say(...FAVORS['ripe-strawberries'].tooLate, ...talkOf('deokbae')),
      ]);
      expect(chatWith('deokbae', morning)).toEqual([say(...talkOf('deokbae'))]);
      expect(tooLate).not.toEqual(cheer);
    });

    it('할머니와는 볼일이 있어 나온 날에만 말을 나눈다', () => {
      expect(chatWith('sundeok', morning)).toEqual([say(...(CALLERS[0]?.talk ?? []))]);
      expect(chatWith('sundeok', NEW_JOURNEY)).toBeUndefined();
    });
  });

  it('친해진 이웃의 속 이야기는 들을 수 있을 때만 벌어진다', () => {
    const friend: Journey = { ...NEW_JOURNEY, day: 2, doneErrands: ['boxes'] };
    const heartOf = (journey: Journey) => eventFor({ kind: 'heart', id: 'deokbae' }, journey);
    expect(heartOf(friend)?.opening).toBe(HEART_TALKS.deokbae?.steps);
    expect(heartOf(finishHeartTalk(friend, 'deokbae'))).toBeNull();
  });

  it('재료 손질은 날마다 다른 이야기이고, 마친 뒤에는 새미와 그냥 말을 나눈다', () => {
    const storyOn = (day: number) => eventFor({ kind: 'prep' }, { ...NEW_JOURNEY, day });
    expect([1, 2, 3].map(storyOn)).toEqual([
      PREP_STORIES.whisk,
      PREP_STORIES.zest,
      PREP_STORIES.slice,
    ]);
    const done = finishPrep(NEW_JOURNEY, 3);
    expect(eventFor({ kind: 'prep' }, done)).toBeNull();
    expect(eventFor({ kind: 'guest', id: 'saemi' }, done)?.opening).toEqual([
      say(...(KITCHEN_TALK[0] ?? [])),
    ]);
  });
});

describe('준비한 만큼 달라지기', () => {
  it('준비한 것이 다 떨어지면 마지막 것을 되풀이한다', () => {
    expect([0, 1, 2, 9].map((index) => nthOrLast(['가', '나', '다'], index))).toEqual([
      '가',
      '나',
      '다',
      '다',
    ]);
  });
});
