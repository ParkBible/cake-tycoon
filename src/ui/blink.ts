/** 켜졌다 꺼졌다 하는 표시가 지금 켜질 차례인지. intervalMs마다 바뀐다 */
export function isBlinkOn(nowMs: number, intervalMs: number): boolean {
  return Math.floor(nowMs / intervalMs) % 2 === 0;
}
