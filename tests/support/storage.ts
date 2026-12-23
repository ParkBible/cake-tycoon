import type { TextStorage } from '../../src/storage/safeStorage';

/** 브라우저 저장소 대신 쓰는 가짜. items로 무엇이 저장됐는지 들여다본다 */
export function memoryStorage(initial: Readonly<Record<string, string>> = {}) {
  const items = new Map(Object.entries(initial));
  const storage: TextStorage = {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
  return { items, storage };
}

/** 용량이 꽉 찬 것처럼 오류를 낸다 */
export function failStorage(): never {
  throw new DOMException('저장할 수 없음', 'QuotaExceededError');
}

/** 읽고 쓰고 지울 때마다 오류가 나는 저장소 */
export const BROKEN_STORAGE: TextStorage = {
  getItem: failStorage,
  setItem: failStorage,
  removeItem: failStorage,
};
