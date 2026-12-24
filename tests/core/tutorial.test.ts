import { describe, expect, it } from 'vitest';
import { Day } from '../../src/core/day';
import { dayConfigFor } from '../../src/core/economy';
import { createRng } from '../../src/core/rng';
import { NEW_SAVE } from '../../src/core/save';
import type { TeaService } from '../../src/core/tea';
import {
  isTimeStopped,
  tutorialFor,
  tutorialStep,
  tutorialText,
  type TutorialTarget,
} from '../../src/core/tutorial';
import type { CustomerMix } from '../../src/data/customers';
import { DAYS } from '../../src/data/days';
import type { CreamId, SheetId } from '../../src/data/recipes';
import { TEA_SERVICE } from '../../src/data/tea';
import { TUTORIALS, type TutorialLines } from '../../src/data/tutorial';
import { NO_UPGRADES } from '../../src/data/upgrades';

interface OpenOptions {
  readonly dayNumber?: number;
  readonly sheet?: SheetId;
  readonly cream?: CreamId;
  readonly ovenCount?: number;
  readonly customerMix?: CustomerMix;
  readonly tea?: TeaService | null;
  readonly seed?: number;
}

/** 진짜 1~2일차 가게에서 첫 손님이 정해 둔 케이크를 주문하게 하고, 그 손님이 앉을 때까지 기다린다 */
function openWithCustomer({
  dayNumber = 1,
  sheet = 'vanilla',
  cream = 'fresh',
  ovenCount = 1,
  customerMix = { normal: 1 },
  tea = null,
  seed = 1,
}: OpenOptions = {}): Day {
  const plan = DAYS[dayNumber - 1];
  if (!plan) throw new Error(`${dayNumber}일차가 없다`);
  const menu = { ...plan.menu, sheets: [sheet], creams: [cream] };
  const config = { ...dayConfigFor({ ...plan, menu }, NO_UPGRADES), ovenCount, customerMix, tea };
  const day = new Day(config, createRng(seed));
  day.update(config.firstArrivalMs);
  return day;
}

function seatOfFirst(day: Day): number {
  return day.seats.findIndex((customer) => customer?.id === 1);
}

function isEmpty(day: Day): boolean {
  return day.seats.every((customer) => customer === null);
}

describe('tutorialFor', () => {
  it('1~2일차에만 있다', () => {
    const days = DAYS.map(({ day }) => day).filter((day) => tutorialFor(NEW_SAVE, day));
    expect(days).toEqual([1, 2]);
  });

  it('목표를 못 채운 날은 다시 보여 주고, 깬 날은 안 보여 준다', () => {
    expect(tutorialFor({ ...NEW_SAVE, stars: { 1: 0 } }, 1)).not.toBeNull();
    expect(tutorialFor({ ...NEW_SAVE, stars: { 1: 1 } }, 1)).toBeNull();
  });
});

describe('tutorialStep', () => {
  it('첫 손님이 오기 전에는 알려 줄 것이 없다', () => {
    const plan = DAYS[0];
    if (!plan) throw new Error('1일차가 없다');
    const day = new Day(dayConfigFor(plan, NO_UPGRADES), createRng(1));
    expect(tutorialStep(day, null)).toBeNull();
  });

  it('재료 하나만 정한 손님에게는 짚어 줄 정답이 없어서 아무것도 안 알려 준다', () => {
    const day = openWithCustomer({ customerMix: { easygoing: 1 } });
    expect(day.seats.some((customer) => customer?.kind === 'easygoing')).toBe(true);
    expect(tutorialStep(day, null)).toBeNull();
  });

  it('냉차만 시킨 손님이 먼저 와 있어도 케이크를 기다리는 손님을 짚는다', () => {
    const tea = { ...TEA_SERVICE, thirstyShare: 0.5, teaOnlyShare: 1 };
    /** 첫 손님이 떠난 뒤 냉차 손님 다음에 케이크 손님이 앉은 가게 */
    const isTeaFirst = (day: Day): boolean => {
      const [first, next] = day.seats
        .filter((customer) => customer !== null)
        .sort((a, b) => a.id - b.id);
      return first?.orders.length === 0 && next !== undefined && next.orders.length > 0;
    };
    const days = Array.from({ length: 30 }, (_, seed) => {
      const day = openWithCustomer({ tea, seed });
      for (let ms = 0; ms < 60_000 && !isTeaFirst(day); ms += 500) day.update(500);
      return day;
    }).filter(isTeaFirst);
    expect(days.length).toBeGreaterThan(0);
    for (const day of days) expect(tutorialStep(day, null)?.id).toBe('bake');
  });

  it('시트 굽기부터 내주기까지 한 단계씩 짚는다', () => {
    const day = openWithCustomer();
    expect(tutorialStep(day, null)).toMatchObject({
      id: 'bake',
      target: { kind: 'sheet', id: 'vanilla' },
    });

    day.bake('vanilla');
    expect(tutorialStep(day, null)).toMatchObject({ id: 'wait', target: null });

    day.update(day.config.bakeMs);
    expect(tutorialStep(day, null)).toMatchObject({
      id: 'take',
      target: { kind: 'oven', index: 0 },
    });

    const plate = day.takeFromOven(0);
    expect(tutorialStep(day, plate)).toMatchObject({
      id: 'cream',
      target: { kind: 'cream', id: 'fresh' },
    });

    day.addCream('fresh', plate);
    const seat = seatOfFirst(day);
    expect(tutorialStep(day, plate)).toMatchObject({
      id: 'serve',
      target: { kind: 'seat', index: seat },
    });

    day.serve(seat, plate);
    expect(tutorialStep(day, null)).toMatchObject({ id: 'praise', target: null });
  });

  it('짚어 준 곳만 누르면 어떤 주문이든 첫 손님에게 내줄 수 있다', () => {
    for (const sheet of ['vanilla', 'choco'] as const) {
      for (const cream of ['fresh', 'choco'] as const) {
        const day = openWithCustomer({ dayNumber: 2, sheet, cream });
        followSteps(day);
        expect(day.servedCount).toBe(1);
      }
    }
  });

  it('다른 재료를 눌러 버린 뒤에도 짚어 준 곳만 누르면 첫 손님에게 내줄 수 있다', () => {
    const day = openWithCustomer({ dayNumber: 2, sheet: 'choco' });
    day.bake('vanilla');
    day.update(day.config.bakeMs);
    day.addCream('choco', day.takeFromOven(0));
    followSteps(day);
    expect(day.servedCount).toBe(1);
  });

  it('손님보다 먼저 시트를 구워 뒀으면 굽기를 건너뛰고 이어서 알려 준다', () => {
    const day = openWithCustomer();
    day.bake('vanilla');
    day.update(day.config.bakeMs);
    day.takeFromOven(0);
    expect(tutorialStep(day, 0)?.id).toBe('cream');
  });

  it('크림 바를 접시가 안 골라져 있으면 접시부터 고르게 한다', () => {
    const day = openWithCustomer();
    day.bake('vanilla');
    day.update(day.config.bakeMs);
    day.takeFromOven(0);
    expect(tutorialStep(day, null)).toMatchObject({
      id: 'select',
      target: { kind: 'plate', index: 0 },
    });
  });

  it('다 만든 케이크가 있는데 다른 접시를 골랐으면 맞는 접시를 고르게 한다', () => {
    const day = openWithCustomer();
    for (let i = 0; i < 2; i++) {
      day.bake('vanilla');
      day.update(day.config.bakeMs);
      day.takeFromOven(0);
    }
    day.addCream('fresh', 0);
    expect(tutorialStep(day, 1)).toMatchObject({
      id: 'select',
      target: { kind: 'plate', index: 0 },
    });
    expect(tutorialStep(day, null)?.id).toBe('serve');
  });

  it('크림을 잘못 바르면 접시를 골라 버리게 한 뒤 다시 굽게 한다', () => {
    const day = openWithCustomer();
    day.bake('vanilla');
    day.update(day.config.bakeMs);
    day.addCream('choco', day.takeFromOven(0));
    expect(tutorialStep(day, null)).toMatchObject({
      id: 'select-wrong',
      target: { kind: 'plate', index: 0 },
    });
    expect(tutorialStep(day, 0)).toMatchObject({ id: 'discard', target: { kind: 'trash' } });

    day.trash(0);
    expect(tutorialStep(day, null)?.id).toBe('bake');
  });

  it('주문과 다른 시트는 접시가 남아 있으면 버리지 않고, 맞는 시트를 굽게 한다', () => {
    const day = openWithCustomer({ dayNumber: 2, sheet: 'choco' });
    day.bake('vanilla');
    expect(tutorialStep(day, null)?.id).toBe('wait');

    day.update(day.config.bakeMs);
    expect(tutorialStep(day, null)?.id).toBe('take');

    const plate = day.takeFromOven(0);
    expect(tutorialStep(day, plate)).toMatchObject({
      id: 'bake',
      target: { kind: 'sheet', id: 'choco' },
    });
  });

  it('주문과 다른 시트가 접시를 다 채웠으면 하나를 버려서 자리를 만들게 한다', () => {
    const day = openWithCustomer({ dayNumber: 2, sheet: 'choco' });
    while (day.plates.includes(null)) {
      day.bake('vanilla');
      day.update(day.config.bakeMs);
      day.takeFromOven(0);
    }
    expect(tutorialStep(day, null)).toMatchObject({
      id: 'select-wrong',
      target: { kind: 'plate', index: 0 },
    });
    followSteps(day);
    expect(day.servedCount).toBe(1);
  });

  it('오븐이 두 개면 다 구워진 쪽을 짚는다', () => {
    const day = openWithCustomer({ ovenCount: 2 });
    day.bake('vanilla');
    day.update(day.config.bakeMs / 2);
    day.bake('vanilla');
    day.update(day.config.bakeMs / 2);
    day.takeFromOven(0);
    day.trash(0);
    day.bake('vanilla');
    day.update(day.config.bakeMs / 2);
    expect(day.ovens.map(({ status }) => status)).toEqual(['baking', 'done']);
    expect(tutorialStep(day, null)?.target).toEqual({ kind: 'oven', index: 1 });
  });

  it('칭찬은 다음 손님이 올 때까지만 한다', () => {
    const day = openWithCustomer();
    followSteps(day);
    expect(tutorialStep(day, null)?.id).toBe('praise');
    while (isEmpty(day)) day.update(1000);
    expect(tutorialStep(day, null)).toBeNull();
  });

  it('다음 손님을 놓쳐서 가게가 비어도 다시 칭찬하지 않는다', () => {
    const day = openWithCustomer();
    followSteps(day);
    while (isEmpty(day)) day.update(1000);
    // 손님이 더 오지 않게 마감시켜서, 놓친 뒤에 가게가 비게 한다
    day.fastForwardToClosing();
    while (day.lostCount === 0) day.update(1000);
    expect(isEmpty(day)).toBe(true);
    expect(tutorialStep(day, null)).toBeNull();
  });
});

describe('무서운 손님이 먼저 와 있을 때', () => {
  it('케이크를 기다리는 손님의 주문을 알려 준다', () => {
    const [plan] = DAYS;
    if (!plan) throw new Error('1일차가 없다');
    const visits = [{ kind: 'scary', look: 'duchil', atMs: 0 }] as const;
    const day = new Day({ ...dayConfigFor(plan, NO_UPGRADES), visits }, createRng(1));
    day.update(1);
    expect(tutorialStep(day, null)).toBeNull();
    day.update(day.config.firstArrivalMs);
    expect(tutorialStep(day, null)?.id).toBe('bake');
  });
});

describe('isTimeStopped', () => {
  it('누를 것을 알려 줄 때만 가게 시간이 멈춘다', () => {
    const day = openWithCustomer();
    expect(isTimeStopped(day, tutorialStep(day, null))).toBe(true);
    day.bake('vanilla');
    expect(isTimeStopped(day, tutorialStep(day, null))).toBe(false);
    expect(isTimeStopped(day, null)).toBe(false);
  });

  it('누를 것을 알려 주는 중이라도 굽는 오븐이 있으면 다 구워질 때까지 시간이 흐른다', () => {
    const day = openWithCustomer();
    day.bake('vanilla');
    day.update(day.config.bakeMs);
    day.addCream('choco', day.takeFromOven(0));
    day.bake('vanilla');
    expect(tutorialStep(day, 0)?.id).toBe('discard');
    expect(isTimeStopped(day, tutorialStep(day, 0))).toBe(false);

    day.update(day.config.bakeMs);
    expect(isTimeStopped(day, tutorialStep(day, 0))).toBe(true);
  });

  it('냉차를 따르는 동안에도 시간이 흘러서, 누른 잔이 멈춰 있다가 나중에 넘치지 않는다', () => {
    const day = openWithCustomer({ tea: TEA_SERVICE });
    day.pressGlass();
    expect(isTimeStopped(day, tutorialStep(day, null))).toBe(false);
    day.update(TEA_SERVICE.pourMs * TEA_SERVICE.readyLevel);
    day.pressGlass();
    expect(day.glass.status).toBe('ready');
    expect(isTimeStopped(day, tutorialStep(day, null))).toBe(true);
  });
});

describe('tutorialText', () => {
  const lines: TutorialLines | undefined = TUTORIALS[2];
  if (!lines) throw new Error('2일차 튜토리얼이 없다');

  it('주문한 재료 이름을 넣어서 말한다', () => {
    const order = { sheet: 'choco', cream: 'fresh', topping: null } as const;
    const target: TutorialTarget = { kind: 'cream', id: 'fresh' };
    expect(tutorialText(lines, { id: 'cream', target, order })).toBe(
      '이제 생크림을 눌러서 바를 차례야.',
    );
  });
});

/** 새미가 짚어 준 곳만 누른다. 첫 손님에게 내주면 멈춘다 */
function followSteps(day: Day): void {
  let selected: number | null = null;
  const MAX_STEPS = 100;
  for (let i = 0; i < MAX_STEPS && day.servedCount === 0; i++) {
    const target: TutorialTarget | null = tutorialStep(day, selected)?.target ?? null;
    if (!target) {
      day.update(500);
      continue;
    }
    switch (target.kind) {
      case 'sheet':
        day.bake(target.id);
        break;
      case 'cream':
        day.addCream(target.id, selected);
        break;
      case 'oven':
        selected = day.takeFromOven(target.index);
        break;
      case 'plate':
        selected = target.index;
        break;
      case 'seat':
        day.serve(target.index, selected);
        break;
      case 'trash':
        if (selected !== null) day.trash(selected);
        selected = null;
        break;
    }
  }
}
