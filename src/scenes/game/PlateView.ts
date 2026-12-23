import Phaser from 'phaser';
import type { Plate } from '../../core/plate';
import { expandRect } from '../../ui/rect';
import { drawHighlight } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { CakeView } from './CakeView';
import {
  plateCakeBottom,
  plateCenterX,
  plateHitRect,
  plateTop,
  type KitchenLayout,
} from './layout';

/** 접시와 그 위 케이크. 고르면 테두리를 두른다 */
export class PlateView extends Phaser.GameObjects.Container {
  private readonly selection: Phaser.GameObjects.Graphics;
  private readonly cake: CakeView;

  constructor(scene: Phaser.Scene, layout: KitchenLayout, index: number) {
    super(scene, 0, 0);
    const centerX = plateCenterX(layout, index);
    this.selection = new Phaser.GameObjects.Graphics(scene);
    // 테두리가 옆 접시나 간판에 걸치지 않게 누르는 영역 안쪽에 그린다
    drawHighlight(
      this.selection,
      expandRect(plateHitRect(layout, index), { horizontal: -1, vertical: -1 }),
    );
    const stand = new Phaser.GameObjects.Image(
      scene,
      centerX,
      plateTop(layout),
      SPRITE_KEYS.cakeStand,
    );
    this.cake = new CakeView(scene, centerX, plateCakeBottom(layout));
    this.add([this.selection, stand.setOrigin(0.5, 0), this.cake]);
  }

  show(plate: Plate, isSelected: boolean): void {
    this.selection.setVisible(isSelected);
    this.cake.show(plate);
  }
}
