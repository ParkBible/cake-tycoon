import { describe, expect, it } from 'vitest';
import { SAVE_KEY } from '../../src/config';
import { NEW_SAVE, serializeSave, type SaveData } from '../../src/core/save';
import { SaveStore, type TextStorage } from '../../src/storage/saveStore';

const PLAYED: SaveData = { ...NEW_SAVE, coins: 320, unlockedDay: 2, stars: { 1: 2 } };

function memoryStorage(initial?: string) {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(SAVE_KEY, initial);
  const storage: TextStorage = {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
  return { items, storage };
}

function fail(): never {
  throw new DOMException('저장할 수 없음', 'QuotaExceededError');
}

describe('SaveStore', () => {
  it('기록이 없으면 새 게임으로 시작한다', () => {
    const store = new SaveStore(memoryStorage().storage);
    expect(store.hasSave).toBe(false);
    expect(store.load()).toEqual(NEW_SAVE);
  });

  it('저장한 기록을 다음에 열었을 때 그대로 읽는다', () => {
    const { storage } = memoryStorage();
    new SaveStore(storage).save(PLAYED);

    const reopened = new SaveStore(storage);
    expect(reopened.hasSave).toBe(true);
    expect(reopened.load()).toEqual(PLAYED);
  });

  it('깨진 기록이 있으면 새 게임으로 시작한다', () => {
    const store = new SaveStore(memoryStorage('{"version":1,"coins":').storage);
    expect(store.hasSave).toBe(false);
    expect(store.load()).toEqual(NEW_SAVE);
  });

  it('지우면 다음에 열어도 기록이 없다', () => {
    const { items, storage } = memoryStorage(serializeSave(PLAYED));
    const store = new SaveStore(storage);
    store.clear();
    expect(store.hasSave).toBe(false);
    expect(items.size).toBe(0);
    expect(new SaveStore(storage).hasSave).toBe(false);
  });

  it('브라우저 저장소를 아예 못 써도 창을 닫기 전까지는 기록을 기억한다', () => {
    const store = new SaveStore(null);
    store.save(PLAYED);
    expect(store.load()).toEqual(PLAYED);
    expect(store.isPersistent).toBe(false);
  });

  it('읽고 쓰고 지울 때 오류가 나도 멈추지 않는다', () => {
    const store = new SaveStore({ getItem: fail, setItem: fail, removeItem: fail });
    expect(store.load()).toEqual(NEW_SAVE);
    store.save(PLAYED);
    expect(store.load()).toEqual(PLAYED);
    expect(store.isPersistent).toBe(false);
    store.clear();
    expect(store.hasSave).toBe(false);
  });

  it('저장에 실패했다가 다시 되면 기록이 남는 상태로 돌아온다', () => {
    const { storage } = memoryStorage();
    let full = true;
    const store = new SaveStore({
      ...storage,
      setItem: (key, value) => (full ? fail() : storage.setItem(key, value)),
    });
    store.save(PLAYED);
    expect(store.isPersistent).toBe(false);

    full = false;
    store.save(PLAYED);
    expect(store.isPersistent).toBe(true);
    expect(new SaveStore(storage).load()).toEqual(PLAYED);
  });
});
