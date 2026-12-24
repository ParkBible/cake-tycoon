import { isCount } from './validate';

type Data = Record<string, unknown>;

/** 버전마다 다음 버전의 모양으로 바꾸는 방법 */
export type Migrations = Readonly<Record<number, (old: Data) => Data>>;

/** 예전 저장을 latest 버전 모양으로 바꾼다. 바꾸는 방법이 없는 버전이면 null */
export function migrate(data: Data, latest: number, migrations: Migrations): Data | null {
  let current = data;
  while (current.version !== latest) {
    const { version } = current;
    if (!isCount(version)) return null;
    const toNext = migrations[version];
    if (!toNext) return null;
    current = { ...toNext(current), version: version + 1 };
  }
  return current;
}
