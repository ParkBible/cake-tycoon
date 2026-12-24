/** 한 줄로 선 사람들 가운데 가장 가까운 두 사람 사이 */
export function closestGap(xs: readonly number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  return Math.min(...sorted.slice(1).map((x, index) => x - (sorted[index] ?? 0)));
}
