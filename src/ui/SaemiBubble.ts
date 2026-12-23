import Phaser from 'phaser';
import { PixelText } from './PixelText';
import type { Rect } from './rect';
import { SAEMI_FACE, drawSaemiFace } from './saemiFace';
import { drawPanel } from './shapes';
import { TEXT_COLORS } from './theme';

// 임시 그림이라 M5에서 얼굴 그림과 함께 다시 맞춘다
const PADDING = { x: 10, y: 8 } as const;
const LINE_SPACING = 3;
/** 얼굴은 말풍선 왼쪽 위에 얹는다 */
const FACE_LEFT = 8;

/** 게임 화면을 가리지 않는 작은 말풍선. 대화창과 달리 글자가 한 번에 다 나오고, 눌러서 넘기지 않는다 */
export class SaemiBubble extends Phaser.GameObjects.Container {
  private readonly lineText: PixelText;

  /** rect는 말풍선 자리. 얼굴은 그 위로 SAEMI_FACE.height만큼 더 올라온다 */
  constructor(scene: Phaser.Scene, rect: Rect) {
    super(scene, 0, 0);
    const g = new Phaser.GameObjects.Graphics(scene);
    drawPanel(g, rect, true);
    drawSaemiFace(g, rect.left + FACE_LEFT, rect.top - SAEMI_FACE.height);
    this.lineText = new PixelText(scene, {
      x: rect.left + PADDING.x,
      y: rect.top + PADDING.y,
      text: '',
      color: TEXT_COLORS.normal,
    });
    this.lineText.setLineSpacing(LINE_SPACING).setWordWrapWidth(rect.width - PADDING.x * 2);
    this.add([g, this.lineText]);
  }

  /** 매 프레임 불러도 된다. 말이 그대로면 다시 그리지 않는다 */
  say(text: string): void {
    this.lineText.setText(text);
  }
}
