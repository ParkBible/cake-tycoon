import Phaser from 'phaser';
import { FONT_FAMILY, FONT_SIZE, GAME_WIDTH } from '../config';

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
      .text(centerX, 140, '케이크타이쿤', {
        fontFamily: FONT_FAMILY,
        fontSize: `${FONT_SIZE * 3}px`,
        color: TITLE_COLOR,
      })
      .setOrigin(0.5);

    const hint = this.add
      .text(centerX, 220, '준비 중', {
        fontFamily: FONT_FAMILY,
        fontSize: `${FONT_SIZE}px`,
        color: HINT_COLOR,
      })
      .setOrigin(0.5);

    // 옛날 게임처럼 부드럽게 사라지지 않고 딱딱 깜빡인다
    this.time.addEvent({
      delay: BLINK_MS,
      loop: true,
      callback: () => hint.setVisible(!hint.visible),
    });
  }
}
