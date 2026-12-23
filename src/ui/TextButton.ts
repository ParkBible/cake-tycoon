import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { PixelText } from './PixelText';
import { isTypingInto } from './TextInput';
import { addHitZone } from './hitZone';
import { centeredRowLeft, expandRect, type Padding, type Rect } from './rect';
import { screenSizeOf } from './screen';
import { BUTTON_LIP, drawPanel } from './shapes';
import { centeredTextY } from './textLayout';
import { DISABLED_ALPHA, TEXT_COLORS } from './theme';

export interface TextButtonOptions {
  readonly rect: Rect;
  /** 줄을 나누려면 \n을 넣는다 */
  readonly label: string;
  /** 글자 왼쪽에 붙는 그림 이름. 있으면 글자를 가운데가 아니라 그림 옆에 맞춘다 */
  readonly icon?: string;
  /** 오른쪽 위 귀퉁이에 걸치는 작은 꼬리표 */
  readonly badge?: string;
  readonly onPress: () => void;
  /** 그 화면에서 가장 많이 누를 버튼. 색이 진하고 엔터로도 눌린다. 한 화면에 하나만 둔다 */
  readonly isPrimary?: boolean;
  /** 손가락으로 누르기 쉽게 그림보다 넓게 눌리게 하는 폭. 이웃 버튼과 겹치지 않게 틈의 절반까지만 준다 */
  readonly hitPadding?: Padding;
  /** 누르는 소리를 내지 않는다. onPress가 다른 소리를 내는 버튼에 쓴다 */
  readonly isSilent?: boolean;
}

const NO_PADDING: Padding = { horizontal: 0, vertical: 0 };
/** 24px 그림을 넣는 버튼에서 그림과 글자가 시작하는 자리 */
const ICON = { left: 8, labelLeft: 38 } as const;
/** 버튼 위로 걸쳐서 안쪽 글자를 가리지 않는다. 세로로 붙은 윗줄 버튼의 아래 끝을 살짝 덮지만 그 글자에는 닿지 않는다 */
const BADGE = { height: 16, paddingX: 5, right: 4, rise: 7 } as const;

/** 네모 안에 글자가 든 버튼. scene.add.existing으로 화면에 올린다 */
export class TextButton extends Phaser.GameObjects.Container {
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly face: Rect;
  private readonly isPrimary: boolean;
  private readonly isSilent: boolean;
  private readonly onPress: () => void;
  private readonly label: PixelText;
  /** 누를 수 없을 때 흐려지는 글자와 그림 */
  private readonly contents: (PixelText | Phaser.GameObjects.Image)[];
  private isDimmed = false;

  constructor(
    scene: Phaser.Scene,
    {
      rect,
      label,
      icon,
      badge,
      onPress,
      isPrimary = false,
      hitPadding = NO_PADDING,
      isSilent = false,
    }: TextButtonOptions,
  ) {
    super(scene, rect.left, rect.top);
    const { width, height } = rect;
    this.face = { left: 0, top: 0, width, height };
    this.isPrimary = isPrimary;
    this.isSilent = isSilent;
    this.onPress = onPress;
    // 글자와 그림은 아래쪽 그늘을 뺀 윗면의 가운데에 놓는다
    const raisedHeight = height - BUTTON_LIP;

    this.panel = new Phaser.GameObjects.Graphics(scene);
    this.drawFace();
    this.label = new PixelText(scene, {
      x: icon ? ICON.labelLeft : Math.round(width / 2),
      y: centeredTextY(0, raisedHeight, label.split('\n').length),
      text: label,
      color: TEXT_COLORS.normal,
      align: icon ? 'left' : 'center',
    });
    this.contents = [this.label];
    if (icon) {
      const image = new Phaser.GameObjects.Image(scene, ICON.left, 0, icon).setOrigin(0);
      this.contents.push(image.setY(Math.round((raisedHeight - image.height) / 2)));
    }
    this.add([this.panel, ...this.contents]);
    if (badge !== undefined) this.addBadge(badge);
    this.add(addHitZone(scene, expandRect(this.face, hitPadding), () => this.press()));
    if (isPrimary) this.pressWithEnter();
  }

  setLabel(label: string): this {
    this.label.setText(label);
    return this;
  }

  /**
   * 흐리게 그리기만 하고 눌리는 것은 그대로다. 눌러도 되는지는 onPress가 부르는 core/가 정한다.
   * 매 프레임 불러도 된다. 그대로면 다시 그리지 않는다
   */
  setDimmed(isDimmed: boolean): this {
    if (isDimmed === this.isDimmed) return this;
    this.isDimmed = isDimmed;
    this.drawFace();
    for (const part of this.contents) part.setAlpha(isDimmed ? DISABLED_ALPHA : 1);
    return this;
  }

  /** 흐린 버튼은 눌러도 아무 일이 없을 때가 많아서 소리도 내지 않는다 */
  private press(): void {
    // 누르고 나서 흐려지는 버튼도 있으니 누르기 전 모습으로 정하고,
    // 효과음 크기를 바꾼 버튼은 바뀐 크기로 들려주게 소리는 나중에 낸다
    const isAudible = !this.isSilent && !this.isDimmed;
    this.onPress();
    if (isAudible) gameAudio.playSfx('click');
  }

  /** 흐린 버튼에서도 그대로 보인다. 지금 못 눌러도 미리 준비할 것은 알아야 한다 */
  private addBadge(text: string): void {
    const label = new PixelText(this.scene, {
      x: 0,
      y: centeredTextY(-BADGE.rise, BADGE.height),
      text,
      color: TEXT_COLORS.accent,
    });
    const width = Math.ceil(label.width) + BADGE.paddingX * 2;
    const left = this.face.width - BADGE.right - width;
    label.setX(left + BADGE.paddingX);
    const tag = new Phaser.GameObjects.Graphics(this.scene);
    drawPanel(tag, { left, top: -BADGE.rise, width, height: BADGE.height }, 'tag');
    this.add([tag, label]);
  }

  private pressWithEnter(): void {
    const { keyboard } = this.scene.input;
    const pressByKey = ({ repeat, target }: KeyboardEvent) => {
      // 앞 화면에서 누른 엔터를 떼지 않고 있어도 저절로 눌리지 않게, 꾹 눌러 반복되는 입력은 버린다.
      // 글자를 치는 중의 엔터는 입력창(TextInput)이 맡는다
      if (!repeat && !isTypingInto(target)) this.press();
    };
    keyboard?.on('keydown-ENTER', pressByKey);
    this.once(Phaser.GameObjects.Events.DESTROY, () => keyboard?.off('keydown-ENTER', pressByKey));
  }

  private drawFace(): void {
    const enabledStyle = this.isPrimary ? 'primary' : 'button';
    this.panel.clear();
    drawPanel(this.panel, this.face, this.isDimmed ? 'disabledButton' : enabledStyle);
  }
}

export interface ButtonRow {
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly gap: number;
}

/** 줄에 놓는 버튼 하나. 자리와 크기는 줄이 정한다 */
export type RowButton = Pick<TextButtonOptions, 'label' | 'onPress' | 'isPrimary' | 'isSilent'>;

/** 위아래로 쌓은 버튼들 */
export interface ButtonColumn {
  readonly centerX: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly gap: number;
}

const ROW_HIT_PADDING = 4;

/** 줄은 화면 가운데에 맞춘다. 누르는 범위는 이웃 버튼과 겹치지 않는 만큼만 넓힌다 */
export function addButtonRow(
  scene: Phaser.Scene,
  row: ButtonRow,
  buttons: readonly RowButton[],
): TextButton[] {
  const centerX = screenSizeOf(scene).width / 2;
  const rowLeft = centeredRowLeft(centerX, buttons.length, row.width, row.gap);
  const hitPadding: Padding = {
    horizontal: Math.min(ROW_HIT_PADDING, Math.floor(row.gap / 2)),
    vertical: ROW_HIT_PADDING,
  };
  return buttons.map((button, index) => {
    const rect: Rect = {
      left: rowLeft + index * (row.width + row.gap),
      top: row.top,
      width: row.width,
      height: row.height,
    };
    return scene.add.existing(new TextButton(scene, { ...button, rect, hitPadding }));
  });
}

/** 옆으로 늘어놓을 자리가 없을 때 위에서부터 쌓는다 */
export function addButtonColumn(
  scene: Phaser.Scene,
  { centerX, top, width, height, gap }: ButtonColumn,
  buttons: readonly RowButton[],
): TextButton[] {
  const hitPadding: Padding = {
    horizontal: ROW_HIT_PADDING,
    vertical: Math.min(ROW_HIT_PADDING, Math.floor(gap / 2)),
  };
  return buttons.map((button, index) => {
    const rect: Rect = {
      left: centerX - width / 2,
      top: top + index * (height + gap),
      width,
      height,
    };
    return scene.add.existing(new TextButton(scene, { ...button, rect, hitPadding }));
  });
}
