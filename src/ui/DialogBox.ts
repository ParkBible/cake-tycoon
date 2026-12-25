import Phaser from 'phaser';
import { FONT_SIZE } from '../config';
import { HEART_ROW, HeartRow } from './HeartRow';
import { PixelText } from './PixelText';
import { isBlinkOn } from './blink';
import { DIALOG_MARGIN_X, DIALOG_PADDING, dialogLineWidth } from './dialogLayout';
import { expandRect, rectCenterX, type Rect } from './rect';
import { screenShapeOf, screenSizeOf } from './screen';
import { PANEL_CORNER, drawPanel, drawRoundFrame } from './shapes';
import { centeredTextY } from './textLayout';
import { TEXT_COLORS, paletteColor } from './theme';

/** 대사 두 줄이 들어가는 높이 */
const BOX_HEIGHT = 64;
/** 따로 정하지 않으면 화면 아래쪽에 이만큼 띄워 둔다 */
const BOTTOM_GAP = 12;
/** 말하는 사람 이름표. 대화창 위쪽 테두리와 한 줄 겹쳐서 붙어 보인다 */
const NAME = { insetX: 12, aboveBox: 21, width: 64, height: 22 } as const;
/** 이웃이 말할 때 이름표 오른쪽 뒤에 붙는 하트. 빈 하트도 보이게 이름표보다 밝다. top은 이름표 위쪽 끝에서 잰다 */
const NAME_HEARTS = { tuck: 4, paddingX: 8, top: 8 } as const;
/** 대화창 테두리 안쪽을 한 번 더 두르는 옅은 줄. inset은 대화창 끝에서 떨어진 거리 */
const INNER_LINE = {
  inset: 3,
  corner: PANEL_CORNER,
  thickness: 1,
  color: paletteColor('P'),
} as const;
/**
 * 말하는 사람의 큰 그림. 대화창 뒤에 서서 허리 위만 보인다.
 * overlap은 그림 아래쪽이 대화창에 가리는 만큼, minTop은 머리가 화면 위로 잘리지 않게 지키는 높이다.
 * centerX는 대화창 왼쪽 끝에서 잰다
 */
const STANDING = { scale: 2, centerX: 88, overlap: 4, minTop: 24 } as const;
const LINE_SPACING = 8;
/** 다 나왔으니 눌러도 된다는 표시 */
const NEXT_MARK = { right: 12, bottom: 8, blinkMs: 400 } as const;

/** 한 사람이 하는 말 하나 */
export interface Speech {
  /** null이면 해설이라 이름표를 숨긴다 */
  readonly name: string | null;
  /** 말하는 사람의 큰 그림. null이면 대화창만 나온다 */
  readonly standing: string | null;
  readonly text: string;
  /** 이름 옆에 보여 줄 하트의 수. 하트가 없는 사람이면 비운다 */
  readonly hearts?: number;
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
  private readonly heartTag: Phaser.GameObjects.Graphics;
  private readonly heartRow: HeartRow;
  private readonly standingImage: Phaser.GameObjects.Image;

  /** top은 대화창 위쪽 끝. 이름표는 그 위로 조금 더 올라온다 */
  constructor(scene: Phaser.Scene, top?: number) {
    super(scene, 0, 0);
    const screen = screenSizeOf(scene);
    const left = DIALOG_MARGIN_X[screenShapeOf(scene)];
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
    // 말하는 사람은 대사마다 바뀌므로 빈 그림으로 만들어 둔다
    this.standingImage = new Phaser.GameObjects.Image(scene, box.left + STANDING.centerX, 0, '')
      .setOrigin(0.5, 0)
      .setScale(STANDING.scale);

    this.lineText = new PixelText(scene, {
      x: box.left + DIALOG_PADDING.x,
      y: box.top + DIALOG_PADDING.y,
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
    this.heartTag = new Phaser.GameObjects.Graphics(scene);
    const { tuck, paddingX, top: heartsTop } = NAME_HEARTS;
    const nameRight = nameRect.left + nameRect.width;
    const heartsWidth = tuck + HEART_ROW.width + paddingX * 2;
    drawPanel(this.heartTag, { ...nameRect, left: nameRight - tuck, width: heartsWidth }, 'card');
    this.heartRow = new HeartRow(scene, nameRight + paddingX, nameRect.top + heartsTop);
    this.nameTag = new Phaser.GameObjects.Container(scene, 0, 0, [
      this.heartTag,
      this.heartRow,
      namePanel,
      this.nameLabel,
    ]);
    this.add([this.standingImage, boxPanel, this.nameTag, this.lineText, this.nextMark]);
  }

  /**
   * 대화창 너비에 맞게 줄을 미리 나눈다.
   * 글자를 하나씩 내보내면서 나누면, 줄 끝에서 쓰던 낱말이 중간에 다음 줄로 튀어 내려간다
   */
  wrap(text: string): string {
    this.lineText.setWordWrapWidth(dialogLineWidth(screenShapeOf(this.scene)));
    const lines = this.lineText.getWrappedText(text);
    // 풀어 두지 않으면 이미 나눈 줄을 한 번 더 나눈다
    this.lineText.setWordWrapWidth(null);
    return lines.join('\n');
  }

  /** 매 프레임 불러도 된다. 글자가 그대로면 다시 그리지 않는다 */
  render({ name, standing, text, hearts, isWaiting }: DialogState): void {
    this.nameTag.setVisible(name !== null);
    this.nameLabel.setText(name ?? '');
    this.heartTag.setVisible(hearts !== undefined);
    this.heartRow.setVisible(hearts !== undefined).show(hearts ?? 0);
    this.standingImage.setVisible(standing !== null);
    if (standing !== null) this.showStanding(standing);
    this.lineText.setText(text);
    this.nextMark.setVisible(isWaiting && isBlinkOn(this.scene.time.now, NEXT_MARK.blinkMs));
  }

  private showStanding(key: string): void {
    const image = this.standingImage.setTexture(key);
    const top = this.box.top + STANDING.overlap - image.displayHeight;
    image.setY(Math.max(STANDING.minTop, top));
  }
}
