import { SAVE_KEY } from '../config';
import { NEW_SAVE, parseSave, serializeSave, type SaveData } from '../core/save';
import { SafeStorage, browserStorage, type TextStorage } from './safeStorage';

/**
 * 저장 데이터를 들고 있다가 바뀔 때마다 브라우저에 적어 둔다.
 * 브라우저 저장소를 못 써도, 창을 닫기 전까지는 그대로 이어서 할 수 있다.
 */
export class SaveStore {
  private readonly storage: SafeStorage;
  private current: SaveData | null;

  constructor(storage: TextStorage | null) {
    this.storage = new SafeStorage(storage);
    this.current = parseSave(this.storage.read(SAVE_KEY));
  }

  /** 이어서 할 기록이 있는지 */
  get hasSave(): boolean {
    return this.current !== null;
  }

  /** 창을 닫아도 기록이 남는지. 아니면 화면에서 미리 알려 준다 */
  get isPersistent(): boolean {
    return this.storage.isPersistent;
  }

  /** 지금 기록. 아직 없으면 새 게임 */
  get data(): SaveData {
    return this.current ?? NEW_SAVE;
  }

  save(data: SaveData): void {
    this.current = data;
    this.storage.write(SAVE_KEY, serializeSave(data));
  }

  /** 기록을 지우고 처음으로 돌아간다 */
  clear(): void {
    this.current = null;
    this.storage.remove(SAVE_KEY);
  }
}

export const saveStore = new SaveStore(browserStorage());
