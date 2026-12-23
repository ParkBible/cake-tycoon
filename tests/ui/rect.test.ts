import { describe, expect, it } from 'vitest';
import { spreadAround } from '../../src/ui/rect';

describe('spreadAround', () => {
  it('하나면 가운데에 놓는다', () => {
    expect(spreadAround(320, 1, 40)).toEqual([320]);
  });

  it('여럿이면 가운데를 기준으로 같은 간격으로 놓는다', () => {
    expect(spreadAround(320, 2, 40)).toEqual([300, 340]);
    expect(spreadAround(100, 3, 10)).toEqual([90, 100, 110]);
  });
});
