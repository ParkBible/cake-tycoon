import type { SheetId } from '../data/recipes';

export type Oven =
  | { readonly status: 'empty' }
  | {
      readonly status: 'baking';
      readonly sheet: SheetId;
      readonly elapsedMs: number;
      readonly bakeMs: number;
    }
  | { readonly status: 'done'; readonly sheet: SheetId };

export const EMPTY_OVEN: Oven = { status: 'empty' };

export function startBaking(sheet: SheetId, bakeMs: number): Oven {
  return { status: 'baking', sheet, elapsedMs: 0, bakeMs };
}

export function tickOven(oven: Oven, dtMs: number): Oven {
  if (oven.status !== 'baking') return oven;
  const elapsedMs = oven.elapsedMs + dtMs;
  if (elapsedMs >= oven.bakeMs) return { status: 'done', sheet: oven.sheet };
  return { ...oven, elapsedMs };
}

/** 0~1. 빈 오븐은 0, 다 구웠으면 1 */
export function bakeProgress(oven: Oven): number {
  switch (oven.status) {
    case 'empty':
      return 0;
    case 'baking':
      return oven.elapsedMs / oven.bakeMs;
    case 'done':
      return 1;
  }
}
