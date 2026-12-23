import Phaser from 'phaser';
import { GALLERY, SPRITES, type GalleryItem } from '../../art/index.ts';
import { GAME_WIDTH } from '../config';
import { addPixelText } from '../ui/PixelText';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';
import { COLORS } from './game/placeholderArt';

// 그림 모아보기: 주소에 ?scene=gallery 를 붙이면 열린다.
// 위 줄은 3배로 키워서 자세히, 아래 줄은 실제 게임 크기(1배)로 작업대 위에 놓고 본다.
const TITLE_Y = 4;
const BIG = { scale: 3, bottom: 196 } as const;
const ACTUAL = { scale: 1, bottom: 300 } as const;
/** 그림 아래와 이름 사이 간격 */
const LABEL_GAP = 4;
const COLUMN_GAP = 24;
const SHELF = { top: 254, height: 60 } as const;

export class GalleryScene extends Phaser.Scene {
  constructor() {
    super('Gallery');
  }

  preload(): void {
    for (const sprite of SPRITES) {
      this.load.image(sprite.name, `assets/generated/${sprite.name}.png`);
    }
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    this.add
      .graphics()
      .fillStyle(COLORS.worktable)
      .fillRect(0, SHELF.top, GAME_WIDTH, SHELF.height);

    this.addLabel(GAME_WIDTH / 2, TITLE_Y, '그림 모아보기 · 시험판');
    this.addLabel(GAME_WIDTH / 2, SHELF.top + SHELF.height + LABEL_GAP, '아래 줄은 실제 게임 크기');

    const widths = GALLERY.map((item) => this.itemWidth(item) * BIG.scale);
    const rowWidth =
      widths.reduce((sum, width) => sum + width, 0) + COLUMN_GAP * (GALLERY.length - 1);
    let left = Math.round(GAME_WIDTH / 2 - rowWidth / 2);

    GALLERY.forEach((item, index) => {
      const width = widths[index] ?? 0;
      const centerX = left + width / 2;
      this.addLayers(item, centerX, BIG.bottom, BIG.scale);
      this.addLabel(centerX, BIG.bottom + LABEL_GAP, item.label);
      this.addLayers(item, centerX, ACTUAL.bottom, ACTUAL.scale);
      left += width + COLUMN_GAP;
    });
  }

  /** 겹쳐 그릴 그림 중 가장 넓은 것의 너비. 불러온 그림에서 잰다 */
  private itemWidth(item: GalleryItem): number {
    return Math.max(...item.layers.map((key) => this.textures.get(key).getSourceImage().width));
  }

  private addLayers(item: GalleryItem, centerX: number, bottom: number, scale: number): void {
    for (const key of item.layers) {
      this.add.image(centerX, bottom, key).setOrigin(0.5, 1).setScale(scale);
    }
  }

  private addLabel(centerX: number, top: number, text: string): void {
    addPixelText(this, { x: centerX, y: top, text, color: TEXT_COLORS.normal, align: 'center' });
  }
}
