import { describe, expect, it } from 'vitest';
import { SAVE_KEY } from '../../src/config';
import { NEW_SAVE } from '../../src/core/save';
import { DEFAULT_SOUND_SETTINGS } from '../../src/core/soundSettings';
import { SaveStore } from '../../src/storage/saveStore';
import { SettingsStore } from '../../src/storage/settingsStore';
import { BROKEN_STORAGE, memoryStorage } from '../support/storage';

const QUIET = { music: 1, sfx: 2 };

describe('SettingsStore', () => {
  it('바꾼 소리 크기를 다음에 열었을 때 그대로 읽는다', () => {
    const { storage } = memoryStorage();
    expect(new SettingsStore(storage).sound).toEqual(DEFAULT_SOUND_SETTINGS);
    new SettingsStore(storage).saveSound(QUIET);
    expect(new SettingsStore(storage).sound).toEqual(QUIET);
  });

  it('소리만 바꿨을 때는 이어서 할 기록이 생기지 않는다', () => {
    const { items, storage } = memoryStorage();
    new SettingsStore(storage).saveSound(QUIET);
    expect(items.has(SAVE_KEY)).toBe(false);
    expect(new SaveStore(storage).hasSave).toBe(false);
  });

  it('진행 기록을 지워도 소리 크기는 남는다', () => {
    const { storage } = memoryStorage();
    new SettingsStore(storage).saveSound(QUIET);
    const saves = new SaveStore(storage);
    saves.save(NEW_SAVE);
    saves.clear();
    expect(new SettingsStore(storage).sound).toEqual(QUIET);
  });

  it('저장이 막혀도 창을 닫기 전까지는 바꾼 크기를 쓴다', () => {
    for (const storage of [null, BROKEN_STORAGE]) {
      const store = new SettingsStore(storage);
      store.saveSound(QUIET);
      expect(store.sound).toEqual(QUIET);
    }
  });
});
