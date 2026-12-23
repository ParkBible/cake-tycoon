// 저장 파일이나 화면 사이에 넘어온 값처럼 모양을 믿을 수 없는 데이터를 확인할 때 쓴다

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 0 이상의 정수 (돈, 개수, 단계) */
export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

/** 저장된 글자를 값으로 바꾼다. 깨졌으면 null이고, 어떤 글자가 와도 오류를 던지지 않는다 */
export function parseJson(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
