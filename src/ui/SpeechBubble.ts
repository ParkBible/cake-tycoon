import Phaser from 'phaser';
import { PixelText } from './PixelText';
import { rectCenterX, type Rect } from './rect';
import { drawPanel } from './shapes';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS } from './theme';

const PADDING = { x: 10, y: 8 } as const;
const LINE_SPACING = 3;
/** 말풍선 위쪽 테두리에 걸치는 이름표 */
const NAME_TAG = { left: 8, rise: 10, width: 40, height: 16 } as const;

/** 게임 화면을 가리지 않는 작은 말풍선. 대화창과 달리 글자가 한 번에 다 나오고, 눌러서 넘기지 않는다 */
export class SpeechBubble extends Phaser.GameObjects.Container {
  private readonly lineText: PixelText;

  /** name은 누가 하는 말인지. 말하는 사람이 바로 뒤에 붙어 있으면 비워 둔다 */
  constructor(scene: Phaser.Scene, rect: Rect, name?: string) {
    super(scene, 0, 0);
    const panel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(panel, rect, 'card');
    this.lineText = new PixelText(scene, {
      x: rect.left + PADDING.x,
      y: rect.top + PADDING.y,
      text: '',
      color: TEXT_COLORS.normal,
    });
    this.lineText.setLineSpacing(LINE_SPACING).setWordWrapWidth(rect.width - PADDING.x * 2);
    this.add([panel, this.lineText]);
    if (name === undefined) return;
    const tag: Rect = {
      left: rect.left + NAME_TAG.left,
      top: rect.top - NAME_TAG.rise,
      width: NAME_TAG.width,
      height: NAME_TAG.height,
    };
    drawPanel(panel, tag, 'tag');
    this.add(
      new PixelText(scene, {
        x: rectCenterX(tag),
        y: centeredTextY(tag.top, tag.height),
        text: name,
        color: TEXT_COLORS.normal,
        align: 'center',
      }),
    );
  }

  /** 매 프레임 불러도 된다. 말이 그대로면 다시 그리지 않는다 */
  say(text: string): void {
    this.lineText.setText(text);
  }
}
