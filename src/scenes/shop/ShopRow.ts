import type Phaser from 'phaser';
import type { Offer } from '../../core/economy';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { TextButton } from '../../ui/TextButton';
import { addHitZone } from '../../ui/hitZone';
import type { Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { LINE_HEIGHT, centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS } from '../../ui/theme';

const TEXT_X = 12;
/** 몇 단계까지 샀는지 (1/2). 줄 오른쪽 끝에서 잰다 */
const LEVEL_RIGHT = 140;
const BUY = { width: 88, height: 28, right: 8 } as const;
/** 줄 사이 틈까지 합쳐 위아래로 넓힌다. 이웃 줄의 버튼과는 겹치지 않는다 */
const BUY_HIT_PADDING = { horizontal: 8, vertical: 8 } as const;

interface ShopRowOptions {
  readonly rect: Rect;
  readonly onSelect: () => void;
  /** 못 사는 버튼을 눌러도 부른다 */
  readonly onBuy: () => void;
}

/** 상점에서 파는 것 한 줄. 줄을 누르면 설명을 듣고 오른쪽 버튼으로 산다 */
export class ShopRow {
  readonly rect: Rect;
  private readonly name: PixelText;
  private readonly description: PixelText;
  private readonly level: PixelText;
  private readonly buy: TextButton;

  constructor(
    scene: Phaser.Scene,
    g: Phaser.GameObjects.Graphics,
    { rect, onSelect, onBuy }: ShopRowOptions,
  ) {
    this.rect = rect;
    drawPanel(g, rect, 'card');
    // 사기 버튼이 위에 오도록 줄 전체를 덮는 이 영역을 먼저 만든다
    addHitZone(scene, rect, onSelect);
    const addText = (x: number, y: number, color: string) =>
      addPixelText(scene, { x: rect.left + x, y: rect.top + y, text: '', color });
    const nameY = centeredTextY(0, rect.height, 2);
    this.name = addText(TEXT_X, nameY, TEXT_COLORS.accent);
    this.description = addText(TEXT_X, nameY + LINE_HEIGHT, TEXT_COLORS.normal);
    this.level = addText(rect.width - LEVEL_RIGHT, nameY, TEXT_COLORS.normal);
    this.buy = scene.add.existing(
      new TextButton(scene, {
        rect: {
          left: rect.left + rect.width - BUY.right - BUY.width,
          top: rect.top + Math.round((rect.height - BUY.height) / 2),
          width: BUY.width,
          height: BUY.height,
        },
        label: '',
        onPress: onBuy,
        hitPadding: BUY_HIT_PADDING,
        isSilent: true,
      }),
    );
  }

  show({ step, level, stepCount, isSoldOut, canBuy }: Offer): void {
    this.name.setText(step.name);
    this.description.setText(step.description);
    this.level.setText(`${level}/${stepCount}`);
    this.buy.setLabel(isSoldOut ? '완료' : `사기 ${step.cost}`);
    this.buy.setDimmed(!canBuy);
  }
}
