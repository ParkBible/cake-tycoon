import Phaser from 'phaser';
import { FONT_SIZE, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { PixelText } from './PixelText';
import type { Rect } from './rect';
import { drawPanel } from './shapes';
import { TEXT_COLORS } from './theme';

// 화면 아래쪽 대화창 배치 (640×360). 임시 그림이라 M5에서 얼굴 그림 자리와 함께 다시 맞춘다
const BOX: Rect = { left: 24, top: GAME_HEIGHT - 96, width: GAME_WIDTH - 48, height: 84 };
/** 말하는 사람 이름표. 대화창 위쪽 테두리와 한 줄 겹쳐서 붙어 보인다 */
const NAME: Rect = { left: BOX.left + 12, top: BOX.top - 21, width: 64, height: 22 };
const PADDING = { x: 16, y: 14 } as const;
const LINE_SPACING = 8;
/** 다 나왔으니 눌러도 된다는 표시 */
const NEXT_MARK = { right: 12, bottom: 8, blinkMs: 400 } as const;

export interface DialogState {
  /** null이면 해설이라 이름표를 숨긴다 */
  readonly name: string | null;
  readonly text: string;
  /** 화면을 누르면 다음 말로 넘어가는 상태인지. 다음 표시(▼)를 깜빡인다 */
  readonly isWaiting: boolean;
}

/** 화면 아래쪽 대화창. 글자가 언제 얼마나 나왔는지는 core/dialogue.ts가 정하고 여기서는 그리기만 한다 */
export class DialogBox extends Phaser.GameObjects.Container {
  private readonly lineText: PixelText;
  private readonly nextMark: PixelText;
  private readonly nameLabel: PixelText;
  private readonly nameTag: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    const boxPanel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(boxPanel, BOX, true);
    this.lineText = new PixelText(scene, {
      x: BOX.left + PADDING.x,
      y: BOX.top + PADDING.y,
      text: '',
      color: TEXT_COLORS.normal,
    });
    this.lineText.setLineSpacing(LINE_SPACING).setWordWrapWidth(BOX.width - PADDING.x * 2);
    this.nextMark = new PixelText(scene, {
      x: BOX.left + BOX.width - NEXT_MARK.right,
      y: BOX.top + BOX.height - NEXT_MARK.bottom - FONT_SIZE,
      text: '▼',
      color: TEXT_COLORS.accent,
      align: 'right',
    });

    const namePanel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(namePanel, NAME, true);
    this.nameLabel = new PixelText(scene, {
      x: NAME.left + NAME.width / 2,
      y: NAME.top + (NAME.height - FONT_SIZE) / 2,
      text: '',
      color: TEXT_COLORS.accent,
      align: 'center',
    });
    this.nameTag = new Phaser.GameObjects.Container(scene, 0, 0, [namePanel, this.nameLabel]);
    this.add([boxPanel, this.nameTag, this.lineText, this.nextMark]);
  }

  /**
   * 대화창 너비에 맞게 줄을 미리 나눈다.
   * 글자를 하나씩 내보내면서 나누면, 줄 끝에서 쓰던 낱말이 중간에 다음 줄로 튀어 내려간다
   */
  wrap(text: string): string {
    return this.lineText.getWrappedText(text).join('\n');
  }

  /** 매 프레임 불러도 된다. 글자가 그대로면 다시 그리지 않는다 */
  render({ name, text, isWaiting }: DialogState): void {
    this.nameTag.setVisible(name !== null);
    this.nameLabel.setText(name ?? '');
    this.lineText.setText(text);
    const isBlinkOn = Math.floor(this.scene.time.now / NEXT_MARK.blinkMs) % 2 === 0;
    this.nextMark.setVisible(isWaiting && isBlinkOn);
  }
}
