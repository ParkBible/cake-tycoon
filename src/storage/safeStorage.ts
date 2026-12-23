/** 브라우저 저장소에서 쓰는 부분만. 테스트에서는 가짜를 넣는다 */
export type TextStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * 사생활 보호 설정이나 용량 부족으로 저장이 막혀도 오류를 내지 않는 저장소.
 * 저장을 못 해도 게임은 계속되어야 해서, 실패하면 그냥 넘어가고 다음에 다시 시도한다
 */
export class SafeStorage {
  private works: boolean;

  constructor(private readonly storage: TextStorage | null) {
    this.works = storage !== null;
  }

  /** 마지막으로 읽거나 쓴 것이 성공했는지. 아니면 창을 닫을 때 사라진다 */
  get isPersistent(): boolean {
    return this.works;
  }

  read(key: string): string | null {
    return this.tryStorage((storage) => storage.getItem(key)) ?? null;
  }

  write(key: string, text: string): void {
    this.tryStorage((storage) => storage.setItem(key, text));
  }

  remove(key: string): void {
    this.tryStorage((storage) => storage.removeItem(key));
  }

  private tryStorage<T>(use: (storage: TextStorage) => T): T | undefined {
    if (!this.storage) return undefined;
    try {
      const value = use(this.storage);
      this.works = true;
      return value;
    } catch {
      this.works = false;
      return undefined;
    }
  }
}

/** 저장소가 막힌 브라우저에서는 localStorage를 읽기만 해도 오류가 난다 */
export function browserStorage(): TextStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
