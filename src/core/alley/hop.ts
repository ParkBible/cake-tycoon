/** 뛰어올랐다가 내려오는 동안 땅에서 뜬 높이. progress는 0에서 1까지이고 한가운데에서 topHeight가 된다 */
export function hopHeight(progress: number, topHeight: number): number {
  return topHeight * 4 * progress * (1 - progress);
}
