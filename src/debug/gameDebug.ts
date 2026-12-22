import type Phaser from 'phaser';
import { PixelText } from '../ui/PixelText';

const SPEEDS = { ONE: 1, TWO: 2, FOUR: 4 } as const;
const HINT = { x: 12, y: 344, color: '#a08090' } as const;

export interface GameDebugHandlers {
  setSpeed(speed: number): void;
  /** 마감까지 남은 시간을 한 번에 흘려보낸다 */
  skipToClosing(): void;
}

/**
 * 하루 장사 화면의 개발용 단축키. 밸런스를 볼 때 하루를 끝까지 기다리지 않으려고 쓴다.
 * 1·2·4: 시간 배속, E: 마감까지 건너뛰기
 */
export function attachGameDebug(scene: Phaser.Scene, handlers: GameDebugHandlers): void {
  const hint = scene.add.existing(
    new PixelText(scene, { x: HINT.x, y: HINT.y, text: '', color: HINT.color }),
  );
  const show = (speed: number) => hint.setText(`디버그 ×${speed} · 1/2/4 배속 · E 마감까지`);
  show(1);

  for (const [key, speed] of Object.entries(SPEEDS)) {
    scene.input.keyboard?.on(`keydown-${key}`, () => {
      handlers.setSpeed(speed);
      show(speed);
    });
  }
  scene.input.keyboard?.on('keydown-E', () => handlers.skipToClosing());
}
