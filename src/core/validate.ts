// 저장 파일이나 화면 사이에 넘어온 값처럼 모양을 믿을 수 없는 데이터를 확인할 때 쓴다

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 0 이상의 정수 (돈, 개수, 단계) */
export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
