import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { addCoins, buyUpgrade, upgradeOffer } from '../core/economy';
import { shopLine } from '../core/guide';
import { MENU } from '../data/music/menu';
import { UPGRADE_IDS, type UpgradeId } from '../data/upgrades';
import { attachShopDebug } from '../debug/shopDebug';
import { isDebugMode } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { SaemiBubble } from '../ui/SaemiBubble';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuHeader } from '../ui/menuHeader';
import type { Rect } from '../ui/rect';
import { screenShapeOf } from '../ui/screen';
import { drawHighlight } from '../ui/shapes';
import { withClick } from '../ui/withClick';
import {
  goToDaySelect,
  goToGame,
  readDay,
  readUpgrade,
  type ResumableScene,
  type ShopRequest,
} from './navigation';
import { ShopRow } from './shop/ShopRow';
import { addSoundButton } from './soundButton';

interface Layout {
  /** 업그레이드 목록 */
  readonly row: Rect & { readonly gap: number };
  /** 새미가 설명하는 말풍선. 얼굴은 그 위로 올라온다 (ui/SaemiBubble.ts) */
  readonly bubble: Rect;
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 말풍선은 목록 오른쪽, 얼굴이 목록 가운데쯤에 오는 높이에 둔다
  wide: {
    row: { left: 24, top: 52, width: 384, height: 42, gap: 4 },
    bubble: { left: 420, top: 124, width: 196, height: 112 },
  },
  // 말풍선은 목록 아래에 둔다
  tall: {
    row: { left: 12, top: 92, width: 336, height: 52, gap: 6 },
    bubble: { left: 12, top: 430, width: 336, height: 84 },
  },
};

export class ShopScene extends Phaser.Scene implements ResumableScene {
  /** 상점에서 나와 바로 시작할 날 */
  private startDay = 1;
  /** 새미가 설명하고 있는 업그레이드. 아직 아무것도 안 눌렀으면 null */
  private selected: UpgradeId | null = null;
  private layout: Layout = LAYOUTS.wide;

  constructor() {
    super('Shop');
  }

  init(data: unknown): void {
    this.startDay = readDay(data) ?? saveStore.data.unlockedDay;
    this.selected = readUpgrade(data);
  }

  resumeData(): ShopRequest {
    return { day: this.startDay, upgrade: this.selected };
  }

  create(): void {
    this.layout = LAYOUTS[screenShapeOf(this)];
    gameAudio.playMusic(MENU);
    const header = addMenuHeader(this, '상점', saveStore.data.coins);
    addSoundButton(this);

    const refresh = () => {
      header.setCoins(saveStore.data.coins);
      selection.clear();
      UPGRADE_IDS.forEach((id, index) => {
        const row = rows[index];
        row?.show(upgradeOffer(saveStore.data, id));
        if (row && id === this.selected) drawHighlight(selection, row.rect);
      });
      bubble.say(shopLine(saveStore.data, this.selected));
    };
    const g = this.add.graphics();
    const rows = UPGRADE_IDS.map((id, index) => {
      const select = () => {
        this.selected = id;
        refresh();
      };
      const rect = this.rowRect(index);
      return new ShopRow(this, g, {
        rect,
        onSelect: withClick(select),
        onBuy: () => {
          const bought = buyUpgrade(saveStore.data, id);
          if (bought) saveStore.save(bought);
          // 못 사도 새미가 까닭을 말해 주니 눌린 소리는 낸다
          gameAudio.playSfx(bought ? 'coin' : 'click');
          select();
        },
      });
    });
    const selection = this.add.graphics();
    const bubble = this.add.existing(new SaemiBubble(this, this.layout.bubble));
    refresh();

    addMenuButtons(this, [
      { label: '날짜 고르기', onPress: () => goToDaySelect(this) },
      {
        label: `${this.startDay}일차 시작`,
        onPress: () => goToGame(this, this.startDay),
        isPrimary: true,
      },
    ]);

    if (isDebugMode()) {
      attachShopDebug(this, (amount) => {
        saveStore.save(addCoins(saveStore.data, amount));
        refresh();
      });
    }
  }

  private rowRect(index: number): Rect {
    const { left, top, width, height, gap } = this.layout.row;
    return { left, top: top + index * (height + gap), width, height };
  }
}
