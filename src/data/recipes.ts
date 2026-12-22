export const SHEET_IDS = ['vanilla', 'choco', 'matcha'] as const;
export const CREAM_IDS = ['fresh', 'choco', 'strawberry'] as const;
export const TOPPING_IDS = ['strawberry', 'cherry', 'blueberry'] as const;

export type SheetId = (typeof SHEET_IDS)[number];
export type CreamId = (typeof CREAM_IDS)[number];
export type ToppingId = (typeof TOPPING_IDS)[number];

export const SHEET_NAMES: Record<SheetId, string> = {
  vanilla: '바닐라',
  choco: '초코',
  matcha: '말차',
};

export const CREAM_NAMES: Record<CreamId, string> = {
  fresh: '생크림',
  choco: '초코크림',
  strawberry: '딸기크림',
};

export const TOPPING_NAMES: Record<ToppingId, string> = {
  strawberry: '딸기',
  cherry: '체리',
  blueberry: '블루베리',
};

/** 그날 손님이 주문할 수 있는 재료 */
export interface Menu {
  readonly sheets: readonly SheetId[];
  readonly creams: readonly CreamId[];
  readonly toppings: readonly ToppingId[];
  /** 2 = 시트+크림, 3 = 토핑까지 */
  readonly steps: 2 | 3;
}
