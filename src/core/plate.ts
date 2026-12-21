import type { Cake } from './order';

/** 빈 접시는 null */
export type Plate = Cake | null;

/** 크림은 시트만 올라간 접시에 바른다 */
export function canAddCream(plate: Plate): plate is Cake {
  return plate !== null && plate.cream === null;
}

/** 토핑은 크림까지 바른 접시에 올린다 */
export function canAddTopping(plate: Plate): plate is Cake {
  return plate !== null && plate.cream !== null && plate.topping === null;
}
