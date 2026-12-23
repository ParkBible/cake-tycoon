export interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * from에서 to까지 던진 것처럼 날아갈 때 progress(0~1)만큼 간 자리.
 * height는 한가운데에서 곧은 길보다 얼마나 높이 뜨는지
 */
export function arcPoint(from: Point, to: Point, height: number, progress: number): Point {
  const lift = 4 * height * progress * (1 - progress);
  return {
    x: Math.round(from.x + (to.x - from.x) * progress),
    y: Math.round(from.y + (to.y - from.y) * progress - lift),
  };
}
