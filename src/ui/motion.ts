import Phaser from 'phaser';
import { arcPoint, type Point } from './arc';
import { screenSizeOf } from './screen';

/** 짧고 작게. 흔들리는 동안에도 주문을 읽고 버튼을 누를 수 있어야 한다 */
const SHAKE = { durationMs: 160, distance: 2 } as const;

export interface Flight {
  readonly from: Point;
  readonly to: Point;
  /** 가운데에서 곧은 길보다 얼마나 높이 뜨는지. 0이면 곧게 간다 */
  readonly arcHeight: number;
  readonly durationMs: number;
  readonly delayMs?: number;
  readonly ease?: string;
  readonly onArrive: () => void;
}

/** 그림을 from에서 to까지 날린다. 기다리는 동안에는 from에 놓여 있다 */
export function fly(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Components.Transform,
  { from, to, arcHeight, durationMs, delayMs = 0, ease = 'Linear', onArrive }: Flight,
): void {
  target.setPosition(from.x, from.y);
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    delay: delayMs,
    duration: durationMs,
    ease,
    onUpdate: (tween) => {
      const { x, y } = arcPoint(from, to, arcHeight, tween.getValue() ?? 1);
      target.setPosition(x, y);
    },
    onComplete: onArrive,
  });
}

/** 화면 전체를 잠깐 흔든다 */
export function shakeScreen(scene: Phaser.Scene): void {
  // Phaser는 흔드는 폭을 화면 크기에 대한 비율로 받는다
  const { width, height } = screenSizeOf(scene);
  const intensity = new Phaser.Math.Vector2(SHAKE.distance / width, SHAKE.distance / height);
  scene.cameras.main.shake(SHAKE.durationMs, intensity);
}
