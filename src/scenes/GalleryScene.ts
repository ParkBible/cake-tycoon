import Phaser from 'phaser';
import { SPRITES } from '../../art/index.ts';
import { GAME_WIDTH } from '../config';
import { PixelText } from '../ui/PixelText';
import { COLORS, TEXT_COLORS } from './game/placeholderArt';

// 그림 모아보기: 주소에 ?scene=gallery 를 붙이면 열린다.
// 위 줄은 3배로 키워서 자세히, 아래 줄은 실제 게임 크기(1배)로 작업대 위에 놓고 본다.
const BIG = { scale: 3, bottom: 196, labelGap: 4 } as const;
const ACTUAL = { scale: 1, bottom: 300, labelGap: 4 } as const;
const COLUMN_GAP = 40;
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
    this.cameras.main.setBackgroundColor(COLORS.background);
    this.add
      .graphics()
      .fillStyle(COLORS.worktable)
      .fillRect(0, SHELF.top, GAME_WIDTH, SHELF.height);

    this.addLabel(GAME_WIDTH / 2, 4, '그림 모아보기 · 시험판');
    this.addLabel(GAME_WIDTH / 2, SHELF.top + SHELF.height + 4, '아래 줄은 실제 게임 크기');

    const widths = SPRITES.map((sprite) => (sprite.rows[0]?.length ?? 0) * BIG.scale);
    const rowWidth =
      widths.reduce((sum, width) => sum + width, 0) + COLUMN_GAP * (SPRITES.length - 1);
    let left = Math.round(GAME_WIDTH / 2 - rowWidth / 2);

    SPRITES.forEach((sprite, index) => {
      const centerX = left + (widths[index] ?? 0) / 2;
      this.add.image(centerX, BIG.bottom, sprite.name).setOrigin(0.5, 1).setScale(BIG.scale);
      this.addLabel(centerX, BIG.bottom + BIG.labelGap, sprite.name);
      this.add.image(centerX, ACTUAL.bottom, sprite.name).setOrigin(0.5, 1).setScale(ACTUAL.scale);
      left += (widths[index] ?? 0) + COLUMN_GAP;
    });
  }

  private addLabel(centerX: number, top: number, text: string): void {
    this.add
      .existing(new PixelText(this, { x: centerX, y: top, text, color: TEXT_COLORS.normal }))
      .setOrigin(0.5, 0);
  }
}
