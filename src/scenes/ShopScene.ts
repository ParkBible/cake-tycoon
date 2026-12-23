import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { buyUpgrade, canBuyUpgrade, nextUpgradeStep } from '../core/economy';
import { UPGRADES, UPGRADE_IDS, type UpgradeId } from '../data/upgrades';
import { attachShopDebug } from '../debug/shopDebug';
import { isDebugMode } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { MENU_BUTTON, TextButton, addButtonRow } from '../ui/TextButton';
import type { Rect } from '../ui/rect';
import { drawPanel } from '../ui/shapes';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';
import { goToDaySelect, goToGame, readDay } from './navigation';

// 상점 화면 배치 (640×360). 임시 그림이라 M5에서 다시 맞춘다
const MARGIN_X = 12;
const TITLE_Y = 12;
const COINS_Y = 18;
const ROW = { left: 60, top: 48, width: 520, height: 42, gap: 4 } as const;
const ROW_TEXT = { x: 12, nameY: 6, descriptionY: 23 } as const;
/** 몇 단계까지 샀는지 (1/2) */
const ROW_LEVEL_X = 384;
const BUY = { width: 88, height: 28, right: 8 } as const;
/** 줄 사이 틈까지 합쳐 위아래로 넓힌다. 이웃 줄의 버튼과는 겹치지 않는다 */
const BUY_HIT_PADDING = { horizontal: 8, vertical: 8 } as const;
const BUTTONS = { ...MENU_BUTTON, top: 300 } as const;

interface UpgradeRow {
  readonly id: UpgradeId;
  readonly name: PixelText;
  readonly description: PixelText;
  readonly level: PixelText;
  readonly buy: TextButton;
}

export class ShopScene extends Phaser.Scene {
  /** 상점에서 나와 바로 시작할 날 */
  private nextDay = 1;

  constructor() {
    super('Shop');
  }

  init(data: unknown): void {
    this.nextDay = readDay(data) ?? saveStore.load().unlockedDay;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addPixelText(this, {
      x: GAME_WIDTH / 2,
      y: TITLE_Y,
      text: '상점',
      color: TEXT_COLORS.money,
      scale: 2,
      align: 'center',
    });
    const coins = addPixelText(this, {
      x: GAME_WIDTH - MARGIN_X,
      y: COINS_Y,
      text: '',
      color: TEXT_COLORS.earned,
      align: 'right',
    });

    const refresh = () => {
      coins.setText(`모은 돈 ${saveStore.load().coins}`);
      for (const row of rows) refreshRow(row);
    };
    const g = this.add.graphics();
    const rows = UPGRADE_IDS.map((id, index) =>
      this.addRow(g, id, index, () => {
        const bought = buyUpgrade(saveStore.load(), id);
        if (!bought) return;
        saveStore.save(bought);
        refresh();
      }),
    );
    refresh();

    const startNextDay = () => goToGame(this, this.nextDay);
    addButtonRow(this, BUTTONS, [
      { label: '날짜 고르기', onPress: () => goToDaySelect(this) },
      { label: `${this.nextDay}일차 시작`, onPress: startNextDay },
    ]);
    this.input.keyboard?.once('keydown-ENTER', startNextDay);

    if (isDebugMode()) {
      attachShopDebug(this, (amount) => {
        const save = saveStore.load();
        saveStore.save({ ...save, coins: save.coins + amount });
        refresh();
      });
    }
  }

  private addRow(
    g: Phaser.GameObjects.Graphics,
    id: UpgradeId,
    index: number,
    onBuy: () => void,
  ): UpgradeRow {
    const rect: Rect = { ...ROW, top: ROW.top + index * (ROW.height + ROW.gap) };
    drawPanel(g, rect, true);
    const addText = (x: number, y: number, color: string) =>
      addPixelText(this, { x: rect.left + x, y: rect.top + y, text: '', color });

    const buyRect: Rect = {
      left: rect.left + rect.width - BUY.right - BUY.width,
      top: rect.top + (rect.height - BUY.height) / 2,
      width: BUY.width,
      height: BUY.height,
    };
    return {
      id,
      name: addText(ROW_TEXT.x, ROW_TEXT.nameY, TEXT_COLORS.money),
      description: addText(ROW_TEXT.x, ROW_TEXT.descriptionY, TEXT_COLORS.normal),
      level: addText(ROW_LEVEL_X, ROW_TEXT.nameY, TEXT_COLORS.normal),
      buy: this.add.existing(
        new TextButton(this, {
          rect: buyRect,
          label: '',
          onPress: onBuy,
          hitPadding: BUY_HIT_PADDING,
        }),
      ),
    };
  }
}

/** 다음에 살 단계를 보여 준다. 다 샀으면 마지막으로 산 단계를 그대로 둔다 */
function refreshRow({ id, name, description, level, buy }: UpgradeRow): void {
  const wallet = saveStore.load();
  const steps = UPGRADES[id];
  const next = nextUpgradeStep(id, wallet.upgrades);
  const shown = next ?? steps.at(-1);
  name.setText(shown?.name ?? '');
  description.setText(shown?.description ?? '');
  level.setText(`${wallet.upgrades[id]}/${steps.length}`);
  buy.setLabel(next ? `사기 ${next.cost}` : '완료');
  buy.setDimmed(!canBuyUpgrade(wallet, id));
}
