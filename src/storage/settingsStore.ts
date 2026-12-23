import { SETTINGS_KEY } from '../config';
import {
  parseSoundSettings,
  serializeSoundSettings,
  type SoundSettings,
} from '../core/soundSettings';
import { SafeStorage, browserStorage, type TextStorage } from './safeStorage';

/**
 * 소리 크기 설정. 진행 기록(saveStore)과 따로 둔다.
 * 같이 두면 소리만 바꿔도 이어서 할 기록이 생기고, '처음부터 하기'를 누르면 설정까지 지워진다
 */
export class SettingsStore {
  private readonly storage: SafeStorage;
  private current: SoundSettings;

  constructor(storage: TextStorage | null) {
    this.storage = new SafeStorage(storage);
    this.current = parseSoundSettings(this.storage.read(SETTINGS_KEY));
  }

  get sound(): SoundSettings {
    return this.current;
  }

  saveSound(settings: SoundSettings): void {
    this.current = settings;
    this.storage.write(SETTINGS_KEY, serializeSoundSettings(settings));
  }
}

export const settingsStore = new SettingsStore(browserStorage());
