import type Phaser from 'phaser';
import type { DayResult } from '../core/day';
import { isDay } from '../core/save';
import { isRecord } from '../core/validate';

// 화면을 옮길 때는 여기 함수만 쓴다. Phaser는 화면에 넘기는 값의 타입을 지켜 주지 않아서,
// 무엇을 넘겨야 하는지는 여기서 정하고 받는 쪽은 확인하고 쓴다.

export function goToTitle({ scene }: Phaser.Scene): void {
  scene.start('Title');
}

export function goToDaySelect({ scene }: Phaser.Scene): void {
  scene.start('DaySelect');
}

export function goToGame({ scene }: Phaser.Scene, day: number): void {
  scene.start('Game', { day });
}

export function goToResult({ scene }: Phaser.Scene, day: number, result: DayResult): void {
  scene.start('Result', { day, result });
}

/** startDay는 상점에서 나와 바로 시작할 날. 다음 날이 안 열렸으면 방금 한 날이다 */
export function goToShop({ scene }: Phaser.Scene, startDay: number): void {
  scene.start('Shop', { day: startDay });
}

/** 넘어온 값에서 날짜를 꺼낸다. 주소의 ?scene= 으로 바로 열면 넘어온 값이 없어서 null이다 */
export function readDay(data: unknown): number | null {
  return isRecord(data) && isDay(data.day) ? data.day : null;
}
