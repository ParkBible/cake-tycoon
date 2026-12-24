import Phaser from 'phaser';
import { SpeechBubble } from './SpeechBubble';
import type { Rect } from './rect';
import { SPRITE_KEYS } from './sprites';

/** 새미는 말풍선 오른쪽 뒤에 서서 윗몸만 내민다. height는 말풍선 위로 보이는 만큼 */
const SAEMI = { right: 8, height: 36 } as const;

/** 새미가 뒤에 서 있는 말풍선. 새미가 이미 화면에 나와 있으면 SpeechBubble만 쓴다 */
export class SaemiBubble extends Phaser.GameObjects.Container {
  private readonly bubble: SpeechBubble;

  /** rect는 말풍선 자리. 새미는 그 위로 SAEMI.height만큼 더 올라온다 */
  constructor(scene: Phaser.Scene, rect: Rect) {
    super(scene, 0, 0);
    const saemi = new Phaser.GameObjects.Image(
      scene,
      rect.left + rect.width - SAEMI.right,
      rect.top - SAEMI.height,
      SPRITE_KEYS.saemi('explain'),
    ).setOrigin(1, 0);
    this.bubble = new SpeechBubble(scene, rect);
    this.add([saemi, this.bubble]);
  }

  say(text: string): void {
    this.bubble.say(text);
  }
}
