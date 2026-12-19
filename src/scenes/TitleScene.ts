import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { PixelText } from '../ui/PixelText';

// 임시 색. M2 시험판에서 팔레트가 정해지면 바꾼다
const BG_COLOR = '#ffd9e8';
const TITLE_COLOR = '#c2456e';
const HINT_COLOR = '#8a5a6e';

const BLINK_MS = 500;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(BG_COLOR);
    const centerX = GAME_WIDTH / 2;

    this.add
      .existing(
        new PixelText(this, {
          x: centerX,
          y: 140,
          text: '케이크타이쿤',
          color: TITLE_COLOR,
          scale: 3,
        }),
      )
      .setOrigin(0.5);

    const hint = this.add
      .existing(new PixelText(this, { x: centerX, y: 220, text: '준비 중', color: HINT_COLOR }))
      .setOrigin(0.5);

    // 옛날 게임처럼 부드럽게 사라지지 않고 딱딱 깜빡인다
    this.time.addEvent({
      delay: BLINK_MS,
      loop: true,
      callback: () => hint.setVisible(!hint.visible),
    });
  }
}
