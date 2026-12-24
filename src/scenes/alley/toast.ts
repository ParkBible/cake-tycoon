import Phaser from 'phaser';
import { PixelText } from '../../ui/PixelText';
import { rectCenterX, type Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { TEXT_COLORS } from '../../ui/theme';

const TITLE_Y = 6;
const DETAIL_Y = 39;
const SHOW_MS = 2600;
const SLIDE_MS = 300;

export interface ToastMessage {
  readonly title: string;
  readonly detail: string;
}

/** 오른 능력치나 받은 것을 위에서 내려 잠깐 보여 준다. 걷거나 말을 거는 것을 막지 않는다 */
export function showToast(scene: Phaser.Scene, rect: Rect, { title, detail }: ToastMessage): void {
  const panel = new Phaser.GameObjects.Graphics(scene);
  drawPanel(panel, rect, 'card');
  const text = { x: rectCenterX(rect), align: 'center' } as const;
  const hiddenY = -(rect.top + rect.height);
  const toast = scene.add.container(0, hiddenY, [
    panel,
    new PixelText(scene, {
      ...text,
      y: rect.top + TITLE_Y,
      text: title,
      color: TEXT_COLORS.accent,
      scale: 2,
    }),
    new PixelText(scene, {
      ...text,
      y: rect.top + DETAIL_Y,
      text: detail,
      color: TEXT_COLORS.normal,
    }),
  ]);
  const slide = { targets: toast, duration: SLIDE_MS, onUpdate: () => snapToPixel(toast) } as const;
  scene.tweens.add({ ...slide, y: 0, ease: 'Back.easeOut' });
  scene.tweens.add({
    ...slide,
    y: hiddenY,
    delay: SHOW_MS,
    ease: 'Sine.easeIn',
    onComplete: () => toast.destroy(),
  });
}

/** 움직이는 동안에도 도트가 어긋나지 않게 한다 */
function snapToPixel(target: Phaser.GameObjects.Container): void {
  target.setY(Math.round(target.y));
}
