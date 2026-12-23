import type Phaser from 'phaser';
import { tutorialText, type TutorialStep } from '../../core/tutorial';
import type { TutorialLines } from '../../data/tutorial';
import { SaemiBubble } from '../../ui/SaemiBubble';
import { isBlinkOn } from '../../ui/blink';
import type { KitchenView } from './KitchenView';
import { TUTORIAL_BUBBLE } from './layout';
import { drawPointingHand, drawSpotlight } from './placeholderArt';

/** 손가락이 콕콕 찌르는 간격과 폭 */
const POKE = { intervalMs: 300, distance: 3 } as const;

/** 튜토리얼 동안 새미의 말풍선과, 지금 누를 곳을 짚는 손가락 */
export class TutorialView {
  private readonly bubble: SaemiBubble;
  private readonly marker: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly kitchen: KitchenView,
    private readonly lines: TutorialLines,
  ) {
    this.bubble = scene.add.existing(new SaemiBubble(scene, TUTORIAL_BUBBLE));
    this.marker = scene.add.graphics();
  }

  render(step: TutorialStep | null): void {
    this.bubble.setVisible(step !== null);
    this.marker.clear();
    if (!step) return;

    this.bubble.say(tutorialText(this.lines, step));
    const rect = step.target && this.kitchen.targetRect(step.target);
    if (!rect) return;
    drawSpotlight(this.marker, rect);
    const isPoking = isBlinkOn(this.scene.time.now, POKE.intervalMs);
    drawPointingHand(this.marker, rect, isPoking ? 0 : POKE.distance);
  }
}
