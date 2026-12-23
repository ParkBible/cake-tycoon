import { describe, expect, it } from 'vitest';
import { frost } from '../../art/frosting.ts';

const COLORS = { body: 'p', shade: 'O', cream: 'C' };

describe('frost', () => {
  it('획의 위쪽에 크림을 얹고 오른쪽과 아래에 그늘을 넣는다', () => {
    expect(frost(['###', '###', '###', '###', '###'], COLORS)).toEqual([
      'CCC',
      'CCC',
      'ppC',
      'ppO',
      'OOO',
    ]);
  });

  it('획이 끊겼다가 다시 시작하면 거기에도 크림을 얹는다', () => {
    const rows = frost(['##', '##', '##', '..', '##', '##', '##'], COLORS);
    expect(rows).toEqual(['CC', 'pO', 'OO', '..', 'CC', 'pO', 'OO']);
  });

  it('얇은 획은 크림에 다 덮이지 않는다', () => {
    expect(frost(['##', '##'], COLORS)).toEqual(['pO', 'OO']);
  });

  it('크림을 얹을 높이를 정하면 그 아래 획은 그늘만 들어간다', () => {
    const rows = frost(['##', '##', '##', '..', '##', '##', '##'], COLORS, 3);
    expect(rows).toEqual(['CC', 'pO', 'OO', '..', 'pO', 'pO', 'OO']);
  });

  it('획이 없는 칸은 비워 둔다', () => {
    expect(frost(['...', '...'], COLORS)).toEqual(['...', '...']);
  });
});
