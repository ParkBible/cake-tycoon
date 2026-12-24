import Phaser from 'phaser';
import { addHitZone } from '../../ui/hitZone';
import { screenSizeOf } from '../../ui/screen';

/** 화면 위의 한 자리 */
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * 화면 아무 데나 대고 끄는 손을 따라간다. 손가락이 그림을 가리지 않게 그림에서 떨어진 데를 끌어도 된다.
 * 새로 대면 onStart를, 댄 채로 움직이면 onMove를 부른다. 돌려준 함수를 부르면 그만 받는다
 */
export function addDragAnywhere(
  scene: Phaser.Scene,
  {
    onStart,
    onMove,
  }: { readonly onStart: (at: ScreenPoint) => void; readonly onMove: (at: ScreenPoint) => void },
): () => void {
  const zone = addHitZone(scene, { left: 0, top: 0, ...screenSizeOf(scene) }, () => {
    const { x, y } = scene.input.activePointer;
    onStart({ x, y });
  });
  zone.on(Phaser.Input.Events.POINTER_MOVE, ({ x, y, isDown }: Phaser.Input.Pointer) => {
    if (isDown) onMove({ x, y });
  });
  return () => zone.destroy();
}

/**
 * 놀이하는 동안에만 듣는 키. 이름은 Phaser의 것(keydown-LEFT)이다. 돌려준 함수를 부르면 그만 듣는다.
 * 꾹 눌러 반복되는 입력은 버린다. 안 그러면 누르고 있는 키가 다음 딸기까지 썬다
 */
export function listenToKeys(
  scene: Phaser.Scene,
  handlers: Readonly<Record<string, () => void>>,
): () => void {
  const { keyboard } = scene.input;
  const stops = Object.entries(handlers).map(([key, handler]) => {
    const press = ({ repeat }: KeyboardEvent) => {
      if (!repeat) handler();
    };
    keyboard?.on(key, press);
    return () => keyboard?.off(key, press);
  });
  return () => {
    for (const stop of stops) stop();
  };
}
