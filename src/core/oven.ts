import type { SheetId } from '../data/recipes';

export type Oven =
  | { readonly status: 'empty' }
  | {
      readonly status: 'baking';
      readonly sheet: SheetId;
      readonly elapsedMs: number;
      readonly bakeMs: number;
    }
  | {
      readonly status: 'done';
      readonly sheet: SheetId;
      /** 다 구운 뒤로 지난 시간 */
      readonly restingMs: number;
    }
  | { readonly status: 'burnt' };

export const EMPTY_OVEN: Oven = { status: 'empty' };

export function startBaking(sheet: SheetId, bakeMs: number): Oven {
  return { status: 'baking', sheet, elapsedMs: 0, bakeMs };
}

/** burnMs: 다 구운 뒤 이만큼 더 두면 탄다. null이면 타지 않는다 */
export function tickOven(oven: Oven, dtMs: number, burnMs: number | null): Oven {
  switch (oven.status) {
    case 'empty':
    case 'burnt':
      return oven;
    case 'baking': {
      const elapsedMs = oven.elapsedMs + dtMs;
      if (elapsedMs < oven.bakeMs) return { ...oven, elapsedMs };
      // 굽기가 끝나고 남은 시간은 그대로 다 구운 뒤의 시간으로 넘긴다
      return tickOven(
        { status: 'done', sheet: oven.sheet, restingMs: 0 },
        elapsedMs - oven.bakeMs,
        burnMs,
      );
    }
    case 'done': {
      const restingMs = oven.restingMs + dtMs;
      if (burnMs !== null && restingMs >= burnMs) return { status: 'burnt' };
      return { ...oven, restingMs };
    }
  }
}

/** 곧 타는지. warningMs: 타기 전 이만큼 남았을 때부터 알린다. 경고가 없거나 타지 않는 날이면 항상 false */
export function isAboutToBurn(
  oven: Oven,
  burnMs: number | null,
  warningMs: number | null,
): boolean {
  if (oven.status !== 'done' || burnMs === null || warningMs === null) return false;
  return burnMs - oven.restingMs <= warningMs;
}

/** 0~1. 빈 오븐은 0, 다 구웠거나 탔으면 1 */
export function bakeProgress(oven: Oven): number {
  switch (oven.status) {
    case 'empty':
      return 0;
    case 'baking':
      return oven.elapsedMs / oven.bakeMs;
    case 'done':
    case 'burnt':
      return 1;
  }
}
