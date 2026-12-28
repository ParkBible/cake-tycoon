import { describe, expect, it } from 'vitest';
import { Walker } from '../../../src/core/alley/walker';

const RANGE = { min: 0, max: 100 };
const SPEED = 50;

describe('Walker', () => {
  it('가려는 자리까지 걸어가서 딱 멈춘다', () => {
    const walker = new Walker(10, RANGE);
    walker.walkTo(40);
    walker.update(200, SPEED);
    expect(walker.x).toBeCloseTo(20);
    expect(walker.isWalking).toBe(true);

    walker.update(1000, SPEED);
    expect(walker.x).toBe(40);
    expect(walker.isWalking).toBe(false);
  });

  it('가려는 자리까지 얼마나 남았는지 알고, 서 있거나 방향키로 걸으면 0이다', () => {
    const walker = new Walker(10, RANGE);
    expect(walker.distanceLeft).toBe(0);
    walker.walkTo(40);
    walker.update(200, SPEED);
    expect(walker.distanceLeft).toBeCloseTo(20);
    walker.steer(-1);
    expect(walker.distanceLeft).toBe(0);
  });

  it('가는 쪽을 보고, 멈춘 뒤에도 그쪽을 본다', () => {
    const walker = new Walker(50, RANGE);
    walker.walkTo(20);
    walker.update(10_000, SPEED);
    expect(walker.heading).toBe(-1);
  });

  it('걸을 수 있는 범위를 벗어나지 않는다', () => {
    const walker = new Walker(90, RANGE);
    walker.walkTo(500);
    walker.update(10_000, SPEED);
    expect(walker.x).toBe(100);
    walker.steer(1);
    walker.update(1000, SPEED);
    expect(walker.x).toBe(100);
  });

  it('방향키를 누르는 동안만 걷고, 가던 곳은 잊는다', () => {
    const walker = new Walker(50, RANGE);
    walker.walkTo(90);
    walker.steer(-1);
    walker.update(200, SPEED);
    expect(walker.x).toBeCloseTo(40);
    walker.steer(null);
    walker.update(1000, SPEED);
    expect(walker.x).toBeCloseTo(40);
  });

  it('이미 그 자리에 있으면 걷지 않는다', () => {
    const walker = new Walker(50, RANGE);
    walker.walkTo(50);
    expect(walker.isWalking).toBe(false);
  });

  it('말을 걸 사람 쪽으로 돌아선다', () => {
    const walker = new Walker(50, RANGE);
    walker.face(10);
    expect(walker.heading).toBe(-1);
    walker.face(50);
    expect(walker.heading).toBe(-1);
  });

  it('가던 데로 바로 옮기면 그쪽을 보고 선다. 가던 데가 없으면 그대로 있는다', () => {
    const walker = new Walker(50, RANGE);
    walker.arrive();
    expect(walker).toMatchObject({ x: 50, heading: 1 });
    walker.walkTo(20);
    walker.arrive();
    expect(walker).toMatchObject({ x: 20, heading: -1, isWalking: false });
  });
});
