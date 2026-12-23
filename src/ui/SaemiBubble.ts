import Phaser from 'phaser';
import { PixelText } from './PixelText';
import type { Rect } from './rect';
import { drawPanel } from './shapes';
import { SPRITE_KEYS } from './sprites';
import { TEXT_COLORS } from './theme';

const PADDING = { x: 10, y: 8 } as const;
const LINE_SPACING = 3;
/** 새미는 말풍선 오른쪽 뒤에 서서 윗몸만 내민다. height는 말풍선 위로 보이는 만큼 */
const SAEMI = { right: 8, height: 36 } as const;

/** 게임 화면을 가리지 않는 작은 말풍선. 대화창과 달리 글자가 한 번에 다 나오고, 눌러서 넘기지 않는다 */
export class SaemiBubble extends Phaser.GameObjects.Container {
  private readonly lineText: PixelText;

  /** rect는 말풍선 자리. 새미는 그 위로 SAEMI.height만큼 더 올라온다 */
  constructor(scene: Phaser.Scene, rect: Rect) {
    super(scene, 0, 0);
    const saemi = new Phaser.GameObjects.Image(
      scene,
      rect.left + rect.width - SAEMI.right,
      rect.top - SAEMI.height,
      SPRITE_KEYS.saemi('explain'),
    ).setOrigin(1, 0);
    const panel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(panel, rect, 'card');
    this.lineText = new PixelText(scene, {
      x: rect.left + PADDING.x,
      y: rect.top + PADDING.y,
      text: '',
      color: TEXT_COLORS.normal,
    });
    this.lineText.setLineSpacing(LINE_SPACING).setWordWrapWidth(rect.width - PADDING.x * 2);
    this.add([saemi, panel, this.lineText]);
  }

  /** 매 프레임 불러도 된다. 말이 그대로면 다시 그리지 않는다 */
  say(text: string): void {
    this.lineText.setText(text);
  }
}
