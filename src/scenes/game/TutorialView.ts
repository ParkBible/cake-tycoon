import type Phaser from 'phaser';
import { tutorialText, type TutorialStep } from '../../core/tutorial';
import type { TutorialLines } from '../../data/tutorial';
import { SaemiBubble } from '../../ui/SaemiBubble';
import { isBlinkOn } from '../../ui/blink';
import { expandRect, type Rect } from '../../ui/rect';
import { PANEL_CORNER, drawRoundFrame } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { paletteColor } from '../../ui/theme';
import type { KitchenView } from './KitchenView';
import { TUTORIAL_BUBBLE } from './layout';

/** 짚는 곳을 두르는 테두리. 고른 접시의 붉은 테두리와 헷갈리지 않게 금색으로, 원래 테두리 바깥에 그린다 */
const SPOTLIGHT = { corner: PANEL_CORNER + 1, thickness: 2, color: paletteColor('v') } as const;
/** 손가락 끝이 손 그림(art/sprites/ui.ts) 왼쪽 위에서 떨어진 거리 */
const HAND_TIP = { x: 6, y: 1 } as const;
/** 글자와 케이크를 가리지 않게 오른쪽 아래 모서리에서 이만큼 안쪽을 짚는다 */
const HAND_INSET = 14;
/** 손가락이 콕콕 찌르는 간격과 폭 */
const POKE = { intervalMs: 300, distance: 3 } as const;

/** 튜토리얼 동안 새미의 말풍선과, 지금 누를 곳을 짚는 손가락 */
export class TutorialView {
  private readonly bubble: SaemiBubble;
  private readonly spotlight: Phaser.GameObjects.Graphics;
  private readonly hand: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly kitchen: KitchenView,
    private readonly lines: TutorialLines,
  ) {
    this.bubble = scene.add.existing(new SaemiBubble(scene, TUTORIAL_BUBBLE));
    this.spotlight = scene.add.graphics();
    this.hand = scene.add.image(0, 0, SPRITE_KEYS.hand).setOrigin(0).setVisible(false);
  }

  render(step: TutorialStep | null): void {
    const target = (step?.target && this.kitchen.targetRect(step.target)) ?? null;
    this.bubble.setVisible(step !== null);
    if (step) this.bubble.say(tutorialText(this.lines, step));

    this.spotlight.clear();
    this.hand.setVisible(target !== null);
    if (target) this.pointAt(target);
  }

  private pointAt(target: Rect): void {
    drawRoundFrame(this.spotlight, expandRect(target, { horizontal: 1, vertical: 1 }), SPOTLIGHT);
    const isPoking = isBlinkOn(this.scene.time.now, POKE.intervalMs);
    this.hand.setPosition(
      target.left + target.width - HAND_INSET - HAND_TIP.x,
      target.top + target.height - HAND_INSET - HAND_TIP.y + (isPoking ? 0 : POKE.distance),
    );
  }
}
