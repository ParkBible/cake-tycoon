import { CREAM_NAMES, SHEET_NAMES, type CreamId, type SheetId } from '../data/recipes';
import { TUTORIALS, type TutorialLines, type TutorialStepId } from '../data/tutorial';
import type { Day } from './day';
import { canBecome, fitsOrder, isWholeCake, type Cake } from './order';
import type { Oven } from './oven';
import type { SaveData } from './save';
import { isCleared } from './scoring';

/** 손가락으로 짚는 곳. index는 자리·접시·오븐 번호 */
export type TutorialTarget =
  | { readonly kind: 'sheet'; readonly id: SheetId }
  | { readonly kind: 'cream'; readonly id: CreamId }
  | { readonly kind: 'oven' | 'plate' | 'seat'; readonly index: number }
  | { readonly kind: 'trash' };

export interface TutorialStep {
  readonly id: TutorialStepId;
  /** 지금 누를 곳. null이면 누를 것 없이 기다리거나 듣기만 하는 단계 */
  readonly target: TutorialTarget | null;
  /** 지금 만드는 주문. 이미 다 내줬으면 null */
  readonly order: Cake | null;
}

/** 그날 보여 줄 튜토리얼. 한 번 깬 날을 다시 할 때는 이미 아는 것이라 안 보여 준다 */
export function tutorialFor(save: SaveData, day: number): TutorialLines | null {
  if (isCleared(save.stars[day] ?? 0)) return null;
  return TUTORIALS[day] ?? null;
}

/**
 * 처음으로 케이크를 내줄 때까지 지금 해야 할 일 하나. 알려 줄 게 없으면 null.
 * 순서를 외워 두지 않고 매번 가게 상태를 보고 정한다. 그래서 시킨 것과 다르게 눌러도 이어서 알려 줄 수 있다.
 * 토핑과 타는 시트가 없고 손님마다 케이크를 통째로 정해 주는 1~2일차에만 쓴다.
 */
export function tutorialStep(day: Day, selectedPlate: number | null): TutorialStep | null {
  if (day.servedCount > 0) return praiseStep(day);

  const first = firstCustomer(day);
  const order = first?.customer.orders[0];
  if (!first || !order || !isWholeCake(order)) return null;
  const step = (id: TutorialStepId, target: TutorialTarget | null): TutorialStep => ({
    id,
    target,
    order,
  });

  const plate = plateFor(day, order, selectedPlate);
  if (plate) {
    const { index, cake } = plate;
    const isSelected = index === selectedPlate;
    if (cake.cream === null && order.cream !== null) {
      return isSelected
        ? step('cream', { kind: 'cream', id: order.cream })
        : step('select', { kind: 'plate', index });
    }
    // 고른 접시가 없으면 손님을 눌렀을 때 주문과 같은 케이크를 알아서 찾아 내준다
    return isSelected || selectedPlate === null
      ? step('serve', { kind: 'seat', index: first.seat })
      : step('select', { kind: 'plate', index });
  }

  const wrongPlates = platesToEmpty(day);
  const [firstWrong] = wrongPlates;
  if (firstWrong !== undefined) {
    return selectedPlate !== null && wrongPlates.includes(selectedPlate)
      ? step('discard', { kind: 'trash' })
      : step('select-wrong', { kind: 'plate', index: firstWrong });
  }

  const { ovens } = day;
  const isOrdered = (oven: Oven) => 'sheet' in oven && oven.sheet === order.sheet;
  const ready = ovens.findIndex((oven) => oven.status === 'done' && isOrdered(oven));
  if (ready !== -1) return step('take', { kind: 'oven', index: ready });
  if (ovens.some(isOrdered)) return step('wait', null);
  if (day.canBake()) return step('bake', { kind: 'sheet', id: order.sheet });
  // 주문과 다른 시트라도 꺼내서 오븐을 비워야 맞는 시트를 구울 수 있다
  const inTheWay = ovens.findIndex(({ status }) => status === 'done');
  return inTheWay === -1 ? step('wait', null) : step('take', { kind: 'oven', index: inTheWay });
}

/**
 * 누를 것을 알려 주는 동안은 가게 시간이 멈춘다. 설명을 읽느라 첫 손님을 놓치지 않게 하려는 것.
 * 굽는 중인 오븐이나 냉차를 따르는 잔이 있으면 끝날 때까지는 흐른다. 방금 누른 것이 멈춰 있으면 고장 난 것처럼 보인다
 */
export function isTimeStopped(day: Day, step: TutorialStep | null): boolean {
  const isBaking = day.ovens.some(({ status }) => status === 'baking');
  const isPouring = day.glass.status === 'pouring';
  return step !== null && step.target !== null && !isBaking && !isPouring;
}

/** 대사 속 {sheet}와 {cream} 자리에 주문한 재료 이름을 넣는다 */
export function tutorialText(lines: TutorialLines, { id, order }: TutorialStep): string {
  const text = lines[id];
  if (!order) return text;
  return text
    .replaceAll('{sheet}', SHEET_NAMES[order.sheet])
    .replaceAll('{cream}', order.cream === null ? '' : CREAM_NAMES[order.cream]);
}

/** 첫 손님을 보낸 뒤 다음 손님이 올 때까지만 칭찬한다 */
function praiseStep(day: Day): TutorialStep | null {
  const isFirstJustServed = day.servedCount === 1 && day.lostCount === 0;
  const isShopEmpty = day.seats.every((customer) => customer === null);
  return isFirstJustServed && isShopEmpty ? { id: 'praise', target: null, order: null } : null;
}

/** 케이크를 기다리는 손님 가운데 가장 먼저 온 사람. 번호는 온 순서대로 붙는다 */
function firstCustomer(day: Day) {
  return day.seats
    .flatMap((customer, seat) =>
      customer && customer.orders.length > 0 ? [{ customer, seat }] : [],
    )
    .sort((a, b) => a.customer.id - b.customer.id)[0];
}

/** 주문한 케이크로 만들 접시. 다 만든 것부터, 그중에서는 이미 고른 것부터 */
function plateFor(day: Day, order: Cake, selectedPlate: number | null) {
  const candidates = day.plates.flatMap((cake, index) =>
    cake && canBecome(cake, order) ? [{ cake, index }] : [],
  );
  const finished = candidates.filter(({ cake }) => fitsOrder(cake, order));
  const usable = finished.length > 0 ? finished : candidates;
  return usable.find(({ index }) => index === selectedPlate) ?? usable[0];
}

/**
 * 비워야 할 접시들. 주문에 맞는 케이크가 하나도 없을 때만 부른다.
 * 크림을 안 바른 시트는 다음 손님에게 쓸 수 있으니, 접시가 모자랄 때만 버리게 한다
 */
function platesToEmpty(day: Day): number[] {
  const isFull = day.plates.every((cake) => cake !== null);
  return day.plates.flatMap((cake, index) =>
    cake && (cake.cream !== null || isFull) ? [index] : [],
  );
}
