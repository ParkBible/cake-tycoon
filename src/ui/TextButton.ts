import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { PixelText } from './PixelText';
import { addHitZone } from './hitZone';
import { centeredRowLeft, expandRect, type Padding, type Rect } from './rect';
import { drawPanel, fillRect } from './shapes';
import { centeredTextY } from './textLayout';
import { DISABLED_ALPHA, TEXT_COLORS, UI_COLORS } from './theme';

export interface TextButtonOptions {
  readonly rect: Rect;
  /** 줄을 나누려면 \n을 넣는다 */
  readonly label: string;
  /** 글자 왼쪽에 붙는 그림 이름. 있으면 글자를 가운데가 아니라 그림 옆에 맞춘다 */
  readonly icon?: string;
  readonly onPress: () => void;
  /** 손가락으로 누르기 쉽게 그림보다 넓게 눌리게 하는 폭. 이웃 버튼과 겹치지 않게 틈의 절반까지만 준다 */
  readonly hitPadding?: Padding;
}

const NO_PADDING: Padding = { horizontal: 0, vertical: 0 };
/** 24px 그림을 넣는 버튼에서 그림과 글자가 시작하는 자리 */
const ICON = { left: 8, labelLeft: 38 } as const;

/** 네모 안에 글자가 든 버튼. scene.add.existing으로 화면에 올린다 */
export class TextButton extends Phaser.GameObjects.Container {
  private readonly label: PixelText;
  /** 누를 수 없을 때 흐려지는 것들 */
  private readonly fading: readonly (
    Phaser.GameObjects.Graphics | PixelText | Phaser.GameObjects.Image
  )[];

  constructor(
    scene: Phaser.Scene,
    { rect, label, icon, onPress, hitPadding = NO_PADDING }: TextButtonOptions,
  ) {
    super(scene, rect.left, rect.top);
    const { width, height } = rect;
    const face: Rect = { left: 0, top: 0, width, height };

    // 버튼이 흐려져도 뒤에 있는 바닥 무늬가 비쳐 글자를 가리지 않게 밑에 한 겹 깐다
    const backing = new Phaser.GameObjects.Graphics(scene);
    fillRect(backing, face, UI_COLORS.background);
    const panel = new Phaser.GameObjects.Graphics(scene);
    drawPanel(panel, face, true);
    this.label = new PixelText(scene, {
      x: icon ? ICON.labelLeft : Math.round(width / 2),
      y: centeredTextY(0, height, label.split('\n').length),
      text: label,
      color: TEXT_COLORS.normal,
      align: icon ? 'left' : 'center',
    });
    const images = icon ? [new Phaser.GameObjects.Image(scene, ICON.left, 0, icon)] : [];
    for (const image of images) {
      image.setOrigin(0).setY(Math.round((height - image.height) / 2));
    }
    this.fading = [panel, this.label, ...images];
    this.add([backing, ...this.fading]);
    this.add(addHitZone(scene, expandRect(face, hitPadding), onPress));
  }

  setLabel(label: string): this {
    this.label.setText(label);
    return this;
  }

  /** 흐리게 그리기만 하고 눌리는 것은 그대로다. 눌러도 되는지는 onPress가 부르는 core/가 정한다 */
  setDimmed(dimmed: boolean): this {
    for (const part of this.fading) part.setAlpha(dimmed ? DISABLED_ALPHA : 1);
    return this;
  }
}

export interface ButtonRow {
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly gap: number;
}

/** 줄에 놓는 버튼 하나. 자리와 크기는 줄이 정한다 */
export type RowButton = Pick<TextButtonOptions, 'label' | 'onPress'>;

/** 메뉴 화면 아래쪽 버튼 크기. 누르는 범위까지 더하면 높이 36px이고, M5에서 44px로 키운다 */
export const MENU_BUTTON = { width: 112, height: 28, gap: 16 } as const;

const ROW_HIT_PADDING = 4;

/** 줄은 화면 가운데에 맞춘다. 누르는 범위는 이웃 버튼과 겹치지 않는 만큼만 넓힌다 */
export function addButtonRow(
  scene: Phaser.Scene,
  row: ButtonRow,
  buttons: readonly RowButton[],
): TextButton[] {
  const rowLeft = centeredRowLeft(GAME_WIDTH / 2, buttons.length, row.width, row.gap);
  const hitPadding: Padding = {
    horizontal: Math.min(ROW_HIT_PADDING, Math.floor(row.gap / 2)),
    vertical: ROW_HIT_PADDING,
  };
  return buttons.map(({ label, onPress }, index) => {
    const rect: Rect = {
      left: rowLeft + index * (row.width + row.gap),
      top: row.top,
      width: row.width,
      height: row.height,
    };
    return scene.add.existing(new TextButton(scene, { rect, label, onPress, hitPadding }));
  });
}
