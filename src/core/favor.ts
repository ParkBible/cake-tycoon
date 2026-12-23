import { CUSTOMER_NAMES, type CustomerKind } from '../data/customers';
import {
  CREAM_NAMES,
  SHEET_NAMES,
  TOPPING_NAMES,
  type CreamId,
  type SheetId,
  type ToppingId,
} from '../data/recipes';
import type { Cake } from './order';
import { isCount, isRecord } from './validate';

// 오늘의 부탁: 새미가 날마다 하나씩 거는 도전. 못 해도 잃는 것은 없고, 해내면 돈을 더 번다.

type FavorIngredient =
  | { readonly layer: 'sheet'; readonly id: SheetId }
  | { readonly layer: 'cream'; readonly id: CreamId }
  | { readonly layer: 'topping'; readonly id: ToppingId };

/**
 * - combo: 콤보를 count번 이어 간다
 * - rush: 러시아워 동안 케이크를 count개 내준다
 * - sell: 그 재료가 든 케이크를 count개 내준다
 * - guest: 그 손님 count명에게 주문한 것을 다 내준다
 * - no-burn, no-loss: 문을 닫을 때까지 시트를 태우지 않는다, 손님을 놓치지 않는다
 */
export type FavorGoal =
  | { readonly kind: 'combo' | 'rush'; readonly count: number }
  | { readonly kind: 'sell'; readonly ingredient: FavorIngredient; readonly count: number }
  | { readonly kind: 'guest'; readonly guest: CustomerKind; readonly count: number }
  | { readonly kind: 'no-burn' | 'no-loss' };

export interface Favor {
  readonly goal: FavorGoal;
  /** 해내면 그날 번 돈에 더해진다. 그래서 별을 따는 데도 도움이 된다 */
  readonly reward: number;
}

export interface FavorProgress {
  /** 지금까지 센 수. 끝까지 지키는 부탁은 늘 0이다 */
  readonly count: number;
  readonly status: 'ongoing' | 'done' | 'failed';
}

export const NEW_FAVOR: FavorProgress = { count: 0, status: 'ongoing' };

/** 부탁을 들어줬는지 따질 때 보는 일들 */
export type FavorNews =
  | {
      readonly type: 'served';
      readonly cake: Cake;
      /** 이번까지 실수 없이 연속으로 내준 케이크 수 */
      readonly streak: number;
      readonly isRushHour: boolean;
      /** 이번 케이크로 주문을 다 받은 손님. 아직 받을 것이 남았으면 null */
      readonly finished: CustomerKind | null;
    }
  | { readonly type: 'rejected' | 'lost' | 'burnt' | 'closed' };

export function advanceFavor(
  goal: FavorGoal,
  progress: FavorProgress,
  news: FavorNews,
): FavorProgress {
  if (progress.status !== 'ongoing') return progress;
  switch (goal.kind) {
    case 'no-burn':
      return keepUntilClosed(progress, news, 'burnt');
    case 'no-loss':
      return keepUntilClosed(progress, news, 'lost');
    case 'combo':
    case 'rush':
    case 'sell':
    case 'guest': {
      if (news.type === 'closed') return { ...progress, status: 'failed' };
      const count = countAfter(goal, progress.count, news);
      return { count, status: count >= goal.count ? 'done' : 'ongoing' };
    }
  }
}

/** 부탁을 두 마디로. 좁은 카드에서는 두 줄로 나눠 적는다 */
export function favorLabel(goal: FavorGoal): readonly [string, string] {
  switch (goal.kind) {
    case 'combo':
      return ['콤보', `${goal.count}번 잇기`];
    case 'rush':
      return ['러시아워에', `${goal.count}개 팔기`];
    case 'sell':
      return [ingredientName(goal.ingredient), `케이크 ${goal.count}개`];
    case 'guest':
      return [CUSTOMER_NAMES[goal.guest], `${goal.count}명`];
    case 'no-burn':
      return ['시트를', '태우지 않기'];
    case 'no-loss':
      return ['손님을', '놓치지 않기'];
  }
}

/** 어디까지 했는지, 해내면 얼마를 더 버는지 */
export function favorStatus({ goal, reward }: Favor, { count, status }: FavorProgress): string {
  if (status === 'done') return `성공! +${reward}`;
  if (status === 'failed') return '다음엔 꼭!';
  return 'count' in goal ? `${count}/${goal.count} · +${reward}` : `지키면 +${reward}`;
}

/** 하루가 끝난 뒤의 부탁 */
export interface FavorResult {
  readonly isDone: boolean;
  readonly reward: number;
}

export function isFavorResult(value: unknown): value is FavorResult {
  return isRecord(value) && typeof value.isDone === 'boolean' && isCount(value.reward);
}

function countAfter(
  goal: Extract<FavorGoal, { readonly count: number }>,
  count: number,
  news: FavorNews,
): number {
  if (news.type !== 'served') {
    const breaksCombo = news.type === 'rejected' || news.type === 'lost';
    return goal.kind === 'combo' && breaksCombo ? 0 : count;
  }
  switch (goal.kind) {
    case 'combo':
      return news.streak;
    case 'rush':
      return news.isRushHour ? count + 1 : count;
    case 'sell':
      return news.cake[goal.ingredient.layer] === goal.ingredient.id ? count + 1 : count;
    case 'guest':
      return news.finished === goal.guest ? count + 1 : count;
  }
}

function keepUntilClosed(
  progress: FavorProgress,
  news: FavorNews,
  failure: 'burnt' | 'lost',
): FavorProgress {
  if (news.type === failure) return { ...progress, status: 'failed' };
  return news.type === 'closed' ? { ...progress, status: 'done' } : progress;
}

function ingredientName(ingredient: FavorIngredient): string {
  switch (ingredient.layer) {
    case 'sheet':
      return SHEET_NAMES[ingredient.id];
    case 'cream':
      return CREAM_NAMES[ingredient.id];
    case 'topping':
      return TOPPING_NAMES[ingredient.id];
  }
}
