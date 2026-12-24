import { SAVE_KEY } from '../config';
import { NEW_SAVE, parseSave, serializeSave, type SaveData } from '../core/save';
import { RecordStore } from './recordStore';
import { browserStorage, type TextStorage } from './safeStorage';

/** 1판의 진행 기록 */
export class SaveStore extends RecordStore<SaveData> {
  constructor(storage: TextStorage | null) {
    super(storage, { key: SAVE_KEY, parse: parseSave, serialize: serializeSave });
  }

  /** 지금 기록. 아직 없으면 새 게임 */
  get data(): SaveData {
    return this.saved ?? NEW_SAVE;
  }
}

export const saveStore = new SaveStore(browserStorage());
