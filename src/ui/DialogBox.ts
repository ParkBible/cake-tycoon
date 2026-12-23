import Phaser from 'phaser';
import { FONT_SIZE, type ScreenShape } from '../config';
import { PixelText } from './PixelText';
import { isBlinkOn } from './blink';
import { expandRect, rectCenterX, type Rect } from './rect';
import { screenShapeOf, screenSizeOf } from './screen';
import { PANEL_CORNER, drawPanel, drawRoundFrame } from './shapes';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS, paletteColor } from './theme';

/** 화면 양 끝에 비워 두는 폭. 세로 화면은 좁아서 대사가 세 줄을 넘지 않게 더 바깥까지 쓴다 */
const MARGIN_X: Readonly<Record<ScreenShape, number>> = { wide: 24, tall: 12 };
const BOX_HEIGHT = 84;
/** 따로 정하지 않으면 화면 아래쪽에 이만큼 띄워 둔다 */
const BOTTOM_GAP = 12;
/** 말하는 사람 이름표. 대화창 위쪽 테두리와 한 줄 겹쳐서 붙어 보인다 */
const NAME = { insetX: 12, aboveBox: 21, width: 64, height: 22 } as const;
/** 대화창 테두리 안쪽을 한 번 더 두르는 옅은 줄. inset은 대화창 끝에서 떨어진 거리 */
const INNER_LINE = {
  inset: 3,
  corner: PANEL_CORNER,
  thickness: 1,
  color: paletteColor('P'),
} as const;
const PADDING = { x: 16, y: 14 } as const;
const FACE_SIZE = 64;
/** 얼굴 그림을 끼우는 액자. inset은 대화창 끝에서 떨어진 거리, textGap은 액자와 대사 사이 */
const FACE_FRAME = { inset: 9, border: 1, textGap: 12, color: paletteColor('p') } as const;
const FACE_FRAME_SIZE = FACE_SIZE + FACE_FRAME.border * 2;
/** 얼굴이 있을 때 대사가 시작하는 자리 (대화창 왼쪽 끝 기준) */
const TEXT_LEFT_BESIDE_FACE = FACE_FRAME.inset + FACE_FRAME_SIZE + FACE_FRAME.textGap;
const LINE_SPACING = 8;
/** 다 나왔으니 눌러도 된다는 표시 */
const NEXT_MARK = { right: 12, bottom: 8, blinkMs: 400 } as const;

/** 한 사람이 하는 말 하나 */
export interface Speech {
  /** null이면 해설이라 이름표를 숨긴다 */
  readonly name: string | null;
  /** 말하는 사람 얼굴 그림. null이면 대사가 그 자리까지 넓게 나온다 */
  readonly face: string | null;
  readonly text: string;
}

interface DialogState extends Speech {
  /** 화면을 누르면 다음 말로 넘어가는 상태인지. 다음 표시(▼)를 깜빡인다 */
  readonly isWaiting: boolean;
}

/** 말하는 사람 이름과 대사가 나오는 대화창. 글자가 언제 얼마나 나왔는지는 core/dialogue.ts가 정하고 여기서는 그리기만 한다 */
export class DialogBox extends Phaser.GameObjects.Container {
  private readonly box: Rect;
  private readonly lineText: PixelText;
  private readonly nextMark: PixelText;
  private readonly nameLabel: PixelText;
  private readonly nameTag: Phaser.GameObjects.Container;
  private readonly faceImage: Phaser.GameObjects.Image;
  private readonly faceFrame: Phaser.GameObjects.Container;

  /** top은 대화창 위쪽 끝. 이름표는 그 위로 조금 더 올라온다 */
  constructor(scene: Phaser.Scene, top?: number) {
    super(scene, 0, 0);
    const screen = screenSizeOf(scene);
    const left = MARGIN_X[screenShapeOf(scene)];
    const box: Rect = {
      left,
      top: top ?? screen.height - BOTTOM_GAP - BOX_HEIGHT,
      width: screen.width - left * 2,
      height: BOX_HEIGHT,
    };
    this.box = box;
    const nameRect: Rect = {
      left: box.left + NAME.insetX,
      top: box.top - NAME.aboveBox,
      width: NAME.width,
      height: NAME.height,
    };
    const boxPanel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(boxPanel, box, 'card');
    const { inset } = INNER_LINE;
    drawRoundFrame(boxPanel, expandRect(box, { horizontal: -inset, vertical: -inset }), INNER_LINE);
    const frameRect: Rect = {
      left: box.left + FACE_FRAME.inset,
      top: box.top + FACE_FRAME.inset,
      width: FACE_FRAME_SIZE,
      height: FACE_FRAME_SIZE,
    };
    const framePanel = new Phaser.GameObjects.Graphics(scene);
    drawRoundFrame(framePanel, frameRect, {
      corner: 1,
      thickness: FACE_FRAME.border,
      color: FACE_FRAME.color,
    });
    // 말하는 사람은 대사마다 바뀌므로 빈 그림으로 만들어 둔다
    this.faceImage = new Phaser.GameObjects.Image(
      scene,
      frameRect.left + FACE_FRAME.border,
      frameRect.top + FACE_FRAME.border,
      '',
    ).setOrigin(0);
    this.faceFrame = new Phaser.GameObjects.Container(scene, 0, 0, [framePanel, this.faceImage]);

    this.lineText = new PixelText(scene, {
      x: this.textLeft(null),
      y: box.top + PADDING.y,
      text: '',
      color: TEXT_COLORS.normal,
    });
    this.lineText.setLineSpacing(LINE_SPACING);
    this.nextMark = new PixelText(scene, {
      x: box.left + box.width - NEXT_MARK.right,
      y: box.top + box.height - NEXT_MARK.bottom - FONT_SIZE,
      text: '▼',
      color: TEXT_COLORS.accent,
      align: 'right',
    });

    const namePanel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(namePanel, nameRect, 'tag');
    this.nameLabel = new PixelText(scene, {
      x: rectCenterX(nameRect),
      y: centeredTextY(nameRect.top, nameRect.height),
      text: '',
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    this.nameTag = new Phaser.GameObjects.Container(scene, 0, 0, [namePanel, this.nameLabel]);
    this.add([boxPanel, this.faceFrame, this.nameTag, this.lineText, this.nextMark]);
  }

  /**
   * 얼굴 옆에 남는 너비에 맞게 줄을 미리 나눈다.
   * 글자를 하나씩 내보내면서 나누면, 줄 끝에서 쓰던 낱말이 중간에 다음 줄로 튀어 내려간다
   */
  wrap(text: string, face: string | null): string {
    const { left, width } = this.box;
    this.lineText.setWordWrapWidth(left + width - PADDING.x - this.textLeft(face));
    const lines = this.lineText.getWrappedText(text);
    // 대사마다 너비가 다르다. 풀어 두지 않으면 이미 나눈 줄을 엉뚱한 너비로 또 나눈다
    this.lineText.setWordWrapWidth(null);
    return lines.join('\n');
  }

  /** 매 프레임 불러도 된다. 글자가 그대로면 다시 그리지 않는다 */
  render({ name, face, text, isWaiting }: DialogState): void {
    this.nameTag.setVisible(name !== null);
    this.nameLabel.setText(name ?? '');
    this.faceFrame.setVisible(face !== null);
    if (face !== null) this.faceImage.setTexture(face);
    this.lineText.setX(this.textLeft(face)).setText(text);
    this.nextMark.setVisible(isWaiting && isBlinkOn(this.scene.time.now, NEXT_MARK.blinkMs));
  }

  private textLeft(face: string | null): number {
    return this.box.left + (face === null ? PADDING.x : TEXT_LEFT_BESIDE_FACE);
  }
}
