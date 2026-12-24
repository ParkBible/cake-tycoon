import { describe, expect, it } from 'vitest';
import { migrate, type Migrations } from '../../src/core/migrate';

const MIGRATIONS: Migrations = {
  1: (old) => ({ ...old, name: '이름' }),
  2: (old) => ({ ...old, coins: 0 }),
};

describe('migrate', () => {
  it('예전 버전에서 지금 버전까지 차례로 바꾼다', () => {
    expect(migrate({ version: 1 }, 3, MIGRATIONS)).toEqual({ version: 3, name: '이름', coins: 0 });
    expect(migrate({ version: 2 }, 3, MIGRATIONS)).toEqual({ version: 3, coins: 0 });
  });

  it('이미 지금 버전이면 그대로 둔다', () => {
    const data = { version: 3, coins: 7 };
    expect(migrate(data, 3, MIGRATIONS)).toBe(data);
  });

  it.each([{}, { version: '1' }, { version: 0 }, { version: 9 }, { version: -1 }])(
    '바꾸는 방법을 모르면 null이다: %o',
    (data) => {
      expect(migrate(data, 3, MIGRATIONS)).toBeNull();
    },
  );
});
