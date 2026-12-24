import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JOURNEY_KEY, SAVE_KEY } from '../../src/config';
import { NEW_JOURNEY, finishMainStory } from '../../src/core/alley/journey';
import { NEW_SAVE } from '../../src/core/save';
import { SaveStore } from '../../src/storage/saveStore';
import { BROKEN_STORAGE, memoryStorage } from '../support/storage';

const TOLD = finishMainStory(NEW_JOURNEY);

/** 주소를 search로 열었을 때의 저장소. 주소는 파일을 읽어 들일 때 한 번만 본다 */
async function openWith(search: string, items: Readonly<Record<string, string>> = {}) {
  const browser = memoryStorage(items);
  vi.stubGlobal('window', { location: { search }, localStorage: browser.storage });
  return { ...browser, ...(await import('../../src/storage/journeyStore')) };
}

describe('JourneyStore', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it('아침에 한 일과 저녁에 번 돈을 다음에 열었을 때 그대로 읽는다', async () => {
    const { JourneyStore, storage } = await openWith('');
    new JourneyStore(storage).keepMorning(TOLD);
    expect(new JourneyStore(storage).saved).toMatchObject({ journey: TOLD, earned: null });
    new JourneyStore(storage).keepEvening(TOLD, 180);
    expect(new JourneyStore(storage).saved).toMatchObject({ journey: TOLD, earned: 180 });
  });

  it('그날 장사를 다시 하면 마지막에 번 돈만 남고, 골목으로 돌아가면 아침이 된다', async () => {
    const { JourneyStore, storage } = await openWith('');
    const store = new JourneyStore(storage);
    store.keepEvening(TOLD, 180);
    store.keepEvening(TOLD, 90);
    expect(store.saved?.earned).toBe(90);
    store.keepMorning(TOLD);
    expect(store.saved?.earned).toBeNull();
  });

  it('기록이 그대로면 매 프레임 불러도 다시 적지 않는다', async () => {
    const { JourneyStore, storage } = await openWith('');
    const setItem = vi.fn();
    const store = new JourneyStore({ ...storage, setItem });
    for (let frame = 0; frame < 60; frame++) store.keepMorning(TOLD);
    expect(setItem).toHaveBeenCalledTimes(1);
    store.keepMorning(finishMainStory(TOLD, true));
    expect(setItem).toHaveBeenCalledTimes(2);
  });

  it('1판의 기록과 서로 건드리지 않는다', async () => {
    const { JourneyStore, items, storage } = await openWith('');
    const [first, second] = [new SaveStore(storage), new JourneyStore(storage)];
    first.save({ ...NEW_SAVE, coins: 320 });
    second.keepMorning(TOLD);
    expect([...items.keys()].sort()).toEqual([JOURNEY_KEY, SAVE_KEY].sort());
    second.clear();
    expect(new SaveStore(storage).data.coins).toBe(320);
    expect(new JourneyStore(storage).hasSave).toBe(false);
  });

  it('브라우저 저장소가 막혀 있어도 창을 닫기 전까지는 이어서 할 수 있다', async () => {
    const { JourneyStore } = await openWith('');
    const store = new JourneyStore(BROKEN_STORAGE);
    store.keepEvening(TOLD, 50);
    expect(store.saved).toMatchObject({ journey: TOLD, earned: 50 });
    expect(store.isPersistent).toBe(false);
  });

  it('주소에 날짜를 적고 구경하는 동안에는 하던 기록을 읽지도 덮어쓰지도 않는다', async () => {
    const saved = await openWith('?scene=alley');
    saved.journeyStore.keepMorning(TOLD);
    const before = Object.fromEntries(saved.items);
    expect(before).toHaveProperty([JOURNEY_KEY]);

    vi.resetModules();
    const visiting = await openWith('?scene=alley&day=3', before);
    expect(visiting.journeyStore.hasSave).toBe(false);
    visiting.journeyStore.keepMorning({ ...NEW_JOURNEY, day: 3 });
    expect(visiting.journeyStore.saved?.journey.day).toBe(3);
    expect(Object.fromEntries(visiting.items)).toEqual(before);
  });
});
