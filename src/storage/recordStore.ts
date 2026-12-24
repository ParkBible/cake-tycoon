import { SafeStorage, type TextStorage } from './safeStorage';

/** 기록을 어디에 어떤 글자로 적는지 */
export interface RecordFormat<T> {
  /** 브라우저 저장소에서 쓰는 이름 */
  readonly key: string;
  /** 저장이 없거나 깨졌으면 null */
  readonly parse: (text: string | null) => T | null;
  readonly serialize: (record: T) => string;
}

/**
 * 이어서 할 기록 하나를 들고 있다가 바뀔 때마다 브라우저에 적어 둔다.
 * 브라우저 저장소를 못 써도, 창을 닫기 전까지는 그대로 이어서 할 수 있다.
 */
export class RecordStore<T> {
  private readonly storage: SafeStorage;
  private current: T | null;

  constructor(
    storage: TextStorage | null,
    private readonly format: RecordFormat<T>,
  ) {
    this.storage = new SafeStorage(storage);
    this.current = format.parse(this.storage.read(format.key));
  }

  /** 이어서 할 기록. 없으면 null */
  get saved(): T | null {
    return this.current;
  }

  get hasSave(): boolean {
    return this.current !== null;
  }

  /** 창을 닫아도 기록이 남는지. 아니면 화면에서 미리 알려 준다 */
  get isPersistent(): boolean {
    return this.storage.isPersistent;
  }

  save(record: T): void {
    this.current = record;
    this.storage.write(this.format.key, this.format.serialize(record));
  }

  /** 기록을 지우고 처음으로 돌아간다 */
  clear(): void {
    this.current = null;
    this.storage.remove(this.format.key);
  }
}
