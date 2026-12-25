import { describe, expect, it } from 'vitest';
import {
  NEW_FAVOR,
  advanceFavor,
  favorLabel,
  favorStatusText,
  isFavorResult,
  type FavorGoal,
  type FavorNews,
  type FavorProgress,
} from '../../src/core/favor';

const cake = { sheet: 'matcha', cream: 'choco', topping: 'cherry' } as const;

function served(extra: Partial<Extract<FavorNews, { type: 'served' }>> = {}): FavorNews {
  return { type: 'served', cake, isRushHour: false, finished: 'normal', ...extra };
}

/** 부탁을 받은 뒤 이런 일들이 차례로 일어났을 때. 콤보는 이어지지 않는다 */
function after(goal: FavorGoal, ...news: readonly FavorNews[]): FavorProgress {
  return news.reduce((progress, item) => advanceFavor(goal, progress, item, 0), NEW_FAVOR);
}

describe('advanceFavor', () => {
  it('콤보 부탁은 지금 이어지는 콤보를 따라가고, 끊기면 0으로 돌아간다', () => {
    const goal = { kind: 'combo', count: 3 } as const;
    const two = advanceFavor(goal, NEW_FAVOR, served(), 2);
    expect(two).toEqual({ count: 2, status: 'ongoing' });
    expect(advanceFavor(goal, two, { type: 'rejected' }, 0).count).toBe(0);
    expect(advanceFavor(goal, two, served(), 3)).toEqual({ count: 3, status: 'done' });
  });

  it('냉차는 콤보만 잇고, 케이크를 세는 부탁에는 들어가지 않는다', () => {
    const tea: FavorNews = { type: 'tea-served' };
    expect(advanceFavor({ kind: 'combo', count: 3 }, NEW_FAVOR, tea, 2).count).toBe(2);
    const cherry = { kind: 'topping', id: 'cherry' } as const;
    expect(after({ kind: 'sell', ingredient: cherry, count: 2 }, served(), tea).count).toBe(1);
    expect(after({ kind: 'no-loss' }, tea).status).toBe('ongoing');
  });

  it('러시아워 부탁은 몰려온 동안 내준 것만 센다', () => {
    const goal = { kind: 'rush', count: 2 } as const;
    const inRush = served({ isRushHour: true });
    expect(after(goal, served(), inRush)).toEqual({ count: 1, status: 'ongoing' });
    expect(after(goal, inRush, served(), inRush).status).toBe('done');
  });

  it('재료 부탁은 그 층에 그 재료가 든 케이크만 센다', () => {
    const matcha = {
      kind: 'sell',
      ingredient: { kind: 'sheet', id: 'matcha' },
      count: 5,
    } as const;
    const vanilla = served({ cake: { ...cake, sheet: 'vanilla' } });
    expect(after(matcha, served(), vanilla, served()).count).toBe(2);

    const chocoSheet = { ...matcha, ingredient: { kind: 'sheet', id: 'choco' } } as const;
    expect(after(chocoSheet, served()).count).toBe(0);
  });

  it('손님 부탁은 주문한 것을 다 받은 그 손님만 센다', () => {
    const goal = { kind: 'guest', guest: 'group', count: 5 } as const;
    const halfServed = served({ finished: null });
    expect(after(goal, halfServed, served({ finished: 'group' }), served()).count).toBe(1);
  });

  it('세는 부탁은 문을 닫을 때까지 다 못 세면 실패한다', () => {
    const goal = { kind: 'combo', count: 3 } as const;
    expect(after(goal, served(), { type: 'closed' }).status).toBe('failed');
  });

  it('지키는 부탁은 한 번이라도 어기면 바로 실패하고, 문을 닫을 때까지 지키면 해낸다', () => {
    const noBurn = { kind: 'no-burn' } as const;
    const noLoss = { kind: 'no-loss' } as const;
    expect(after(noBurn, { type: 'burnt' }).status).toBe('failed');
    expect(after(noBurn, { type: 'lost' }, { type: 'closed' }).status).toBe('done');
    expect(after(noLoss, { type: 'lost' }).status).toBe('failed');
    expect(after(noLoss, { type: 'burnt' }, { type: 'closed' }).status).toBe('done');
  });

  it('한 번 정해진 결과는 그 뒤에 무슨 일이 있어도 바뀌지 않는다', () => {
    const goal = { kind: 'guest', guest: 'normal', count: 1 } as const;
    const done = after(goal, served(), { type: 'lost' }, { type: 'closed' });
    expect(done.status).toBe('done');
    const failed = after({ kind: 'no-loss' }, { type: 'lost' }, { type: 'closed' });
    expect(failed.status).toBe('failed');
  });
});

describe('부탁 쪽지', () => {
  const combo = { goal: { kind: 'combo', count: 8 }, reward: 50 } as const;

  it('무엇을 얼마나 해야 하는지 이름과 수로 적는다', () => {
    const sell = {
      kind: 'sell',
      ingredient: { kind: 'cream', id: 'strawberry' },
      count: 12,
    } as const;
    expect(favorLabel(sell).join(' ')).toBe('딸기크림 케이크 12개');
    expect(favorLabel({ kind: 'guest', guest: 'vip', count: 4 }).join(' ')).toBe('VIP 4명');
  });

  it('하는 동안에는 어디까지 했는지와 받을 돈을, 끝나면 결과를 보여 준다', () => {
    expect(favorStatusText(combo, { count: 3, status: 'ongoing' })).toBe('3/8 · +50');
    expect(favorStatusText(combo, { count: 8, status: 'done' })).toBe('성공! +50');
    expect(favorStatusText(combo, { count: 3, status: 'failed' })).toBe('다음엔 꼭!');
    const noLoss = { goal: { kind: 'no-loss' }, reward: 120 } as const;
    expect(favorStatusText(noLoss, NEW_FAVOR)).toBe('지키면 +120');
  });
});

describe('isFavorResult', () => {
  it('해냈는지와 받을 돈이 다 있어야 한다', () => {
    expect(isFavorResult({ isDone: true, reward: 50 })).toBe(true);
    expect(isFavorResult({ isDone: true })).toBe(false);
    expect(isFavorResult({ isDone: 1, reward: 50 })).toBe(false);
    expect(isFavorResult(null)).toBe(false);
  });
});
