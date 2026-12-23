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

/** 케이크에 올리는 재료 하나. 이름이 같은 재료(초코 시트와 초코크림)가 있어서 종류까지 적는다 */
export type Ingredient =
  | { readonly kind: 'sheet'; readonly id: SheetId }
  | { readonly kind: 'cream'; readonly id: CreamId }
  | { readonly kind: 'topping'; readonly id: ToppingId };

/** 손님이 무엇이든 좋다고 한 재료 자리에 적는다 */
export const ANYTHING = 'any' as const;
export type Anything = typeof ANYTHING;

/** 그날 유난히 많이 찾는 재료. 적지 않은 종류는 골고루 시킨다 */
export interface PopularIngredients {
  readonly sheet?: SheetId;
  readonly cream?: CreamId;
  readonly topping?: ToppingId;
}

/** 인기 재료를 시키는 비율. 미리 만들어 둘 만큼 자주 나오되, 가끔은 빗나가야 한다 */
export const POPULAR_SHARE = 0.7;

/** 그날 손님이 주문할 수 있는 재료 */
export interface Menu {
  readonly sheets: readonly SheetId[];
  readonly creams: readonly CreamId[];
  readonly toppings: readonly ToppingId[];
  /** 2 = 시트+크림, 3 = 토핑까지 */
  readonly steps: 2 | 3;
  readonly popular?: PopularIngredients;
}
