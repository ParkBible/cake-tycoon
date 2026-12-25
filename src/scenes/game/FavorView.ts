import Phaser from 'phaser';
import { favorLabel, favorStatusText, type Favor, type FavorProgress } from '../../core/favor';
import type { FriendId } from '../../data/alley/neighbors';
import { PixelText } from '../../ui/PixelText';
import { drawHighlight, drawPanel } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { DISABLED_ALPHA, TEXT_COLORS } from '../../ui/theme';
import type { KitchenLayout } from './layout';

/** 부탁한 이웃이 쪽지 위로 얼굴을 빼꼼 내민다. rows는 그림에서 보이는 윗부분, right는 쪽지 오른쪽 끝에서 잰다. overlap만큼 쪽지 테두리와 겹쳐 사이가 뜨지 않는다 */
const FACE = { rows: 25, right: 22, overlap: 1 } as const;

/** 오늘의 부탁을 적은 쪽지. 새미의 설명이 끝난 뒤에도 무엇을 하기로 했는지, 어디까지 했는지 보인다 */
export class FavorView extends Phaser.GameObjects.Container {
  private readonly statusText: PixelText;
  /** 해낸 뒤에 쪽지에 두르는 테두리 */
  private readonly doneFrame: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    { favorCard }: KitchenLayout,
    private readonly favor: Favor,
    /** 부탁한 이웃. 새미의 부탁이면 null */
    from: FriendId | null,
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
    if (from) {
      const face = new Phaser.GameObjects.Image(
        scene,
        rect.left + rect.width - FACE.right,
        rect.top - FACE.rows + FACE.overlap,
        SPRITE_KEYS.alleyPerson(from, 'stand'),
      ).setOrigin(0.5, 0);
      this.add(face.setCrop(0, 0, face.width, FACE.rows).setFlipX(true));
    }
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
