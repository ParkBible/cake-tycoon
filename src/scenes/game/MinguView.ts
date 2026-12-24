import Phaser from 'phaser';
import type { DayEvent } from '../../core/day';
import type { MinguPose } from '../../data/people';
import { isBlinkOn } from '../../ui/blink';
import { SPRITE_KEYS } from '../../ui/sprites';
import type { KitchenLayout } from './layout';

interface Reaction {
  readonly pose: MinguPose;
  readonly durationMs: number;
}

const SERVE: Reaction = { pose: 'serve', durationMs: 900 };
const SULK: Reaction = { pose: 'sulk', durationMs: 1500 };
const GLARE: Reaction = { pose: 'glare', durationMs: 700 };

/** 일이 생기면 잠깐 바뀌는 자세. 없는 일은 자세를 바꾸지 않는다 */
const REACTIONS: Readonly<Partial<Record<DayEvent['type'], Reaction>>> = {
  served: SERVE,
  'tea-served': SERVE,
  'tea-spilled': SULK,
  rejected: SULK,
  'customer-left': SULK,
  burnt: SULK,
  glared: GLARE,
  shooed: GLARE,
  caught: GLARE,
  escaped: SULK,
};

/** 거품기를 한쪽에서 다른 쪽으로 옮기는 간격 */
const STIR_MS = 250;

/** 주방 바닥에 선 민구. 가게에서 일어난 일을 몸짓으로 보여 줄 뿐, 누를 수는 없다 */
export class MinguView extends Phaser.GameObjects.Image {
  private reaction: { readonly pose: MinguPose; readonly untilMs: number } | null = null;

  constructor(scene: Phaser.Scene, { mingu }: KitchenLayout) {
    super(scene, mingu.centerX, mingu.bottom, SPRITE_KEYS.mingu('stand'));
    this.setOrigin(0.5, 1);
  }

  react(event: DayEvent): void {
    const reaction = REACTIONS[event.type];
    if (!reaction) return;
    this.reaction = {
      pose: reaction.pose,
      untilMs: this.scene.time.now + reaction.durationMs,
    };
  }

  /** 오븐이 도는 동안에는 다음 반죽을 젓는다 */
  show(isBaking: boolean): void {
    this.setTexture(SPRITE_KEYS.mingu(this.pose(isBaking)));
  }

  private pose(isBaking: boolean): MinguPose {
    const nowMs = this.scene.time.now;
    if (this.reaction && nowMs < this.reaction.untilMs) return this.reaction.pose;
    if (!isBaking) return 'stand';
    return isBlinkOn(nowMs, STIR_MS) ? 'stir-1' : 'stir-2';
  }
}
