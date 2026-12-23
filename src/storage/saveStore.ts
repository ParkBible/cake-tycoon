import { SAVE_KEY } from '../config';
import { NEW_SAVE, parseSave, serializeSave, type SaveData } from '../core/save';

/** 브라우저 저장소에서 쓰는 부분만. 테스트에서는 가짜를 넣는다 */
export type TextStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * 저장 데이터를 들고 있다가 바뀔 때마다 브라우저에 적어 둔다.
 * 사생활 보호 설정이나 용량 부족으로 브라우저 저장소를 못 써도, 창을 닫기 전까지는 그대로 이어서 할 수 있다.
 */
export class SaveStore {
  private current: SaveData | null;
  private storageWorks: boolean;

  constructor(private readonly storage: TextStorage | null) {
    this.storageWorks = storage !== null;
    this.current = parseSave(this.tryStorage((s) => s.getItem(SAVE_KEY)) ?? null);
  }

  /** 이어서 할 기록이 있는지 */
  get hasSave(): boolean {
    return this.current !== null;
  }

  /** 창을 닫아도 기록이 남는지. 아니면 화면에서 미리 알려 준다 */
  get isPersistent(): boolean {
    return this.storageWorks;
  }

  /** 지금 기록. 아직 없으면 새 게임 */
  get data(): SaveData {
    return this.current ?? NEW_SAVE;
  }

  save(data: SaveData): void {
    this.current = data;
    this.tryStorage((s) => s.setItem(SAVE_KEY, serializeSave(data)));
  }

  /** 기록을 지우고 처음으로 돌아간다 */
  clear(): void {
    this.current = null;
    this.tryStorage((s) => s.removeItem(SAVE_KEY));
  }

  private tryStorage<T>(use: (storage: TextStorage) => T): T | undefined {
    if (!this.storage) return undefined;
    try {
      const value = use(this.storage);
      this.storageWorks = true;
      return value;
    } catch {
      // 저장이 막혀도 게임은 계속되어야 한다. 다음에 저장할 때 다시 시도한다
      this.storageWorks = false;
      return undefined;
    }
  }
}

/** 저장소가 막힌 브라우저에서는 localStorage를 읽기만 해도 오류가 난다 */
function browserStorage(): TextStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const saveStore = new SaveStore(browserStorage());
