import Phaser from 'phaser';
import { favorLabel, favorStatusText, type Favor, type FavorProgress } from '../../core/favor';
import { PixelText } from '../../ui/PixelText';
import { drawHighlight, drawPanel } from '../../ui/shapes';
import { DISABLED_ALPHA, TEXT_COLORS } from '../../ui/theme';
import type { KitchenLayout } from './layout';

/** 오늘의 부탁을 적은 쪽지. 새미의 설명이 끝난 뒤에도 무엇을 하기로 했는지, 어디까지 했는지 보인다 */
export class FavorView extends Phaser.GameObjects.Container {
  private readonly statusText: PixelText;
  /** 해낸 뒤에 쪽지에 두르는 테두리 */
  private readonly doneFrame: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    { favorCard }: KitchenLayout,
    private readonly favor: Favor,
  ) {
    super(scene, 0, 0);
    const { rect, titleText, goalText, goalSeparator, statusText } = favorCard;
    const card = new Phaser.GameObjects.Graphics(scene);
    drawPanel(card, rect, 'card');
    this.doneFrame = new Phaser.GameObjects.Graphics(scene);
    drawHighlight(this.doneFrame, rect);
    const title = { ...titleText, text: '오늘의 부탁', color: TEXT_COLORS.accent };
    const goal = {
      ...goalText,
      text: favorLabel(favor.goal).join(goalSeparator),
      color: TEXT_COLORS.normal,
    };
    this.statusText = new PixelText(scene, { ...statusText, text: '', color: TEXT_COLORS.earned });
    this.add([
      card,
      this.doneFrame,
      new PixelText(scene, title),
      new PixelText(scene, goal),
      this.statusText,
    ]);
  }

  show(progress: FavorProgress): void {
    this.statusText.setText(favorStatusText(this.favor, progress));
    this.doneFrame.setVisible(progress.status === 'done');
    this.setAlpha(progress.status === 'failed' ? DISABLED_ALPHA : 1);
  }
}
