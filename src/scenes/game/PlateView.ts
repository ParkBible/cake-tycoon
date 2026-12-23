import Phaser from 'phaser';
import type { Plate } from '../../core/plate';
import { expandRect } from '../../ui/rect';
import { drawHighlight } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { CakeView } from './CakeView';
import { PLATE_TOP, plateCenterX, plateHitRect } from './layout';

/** 케이크 바닥 테두리가 접시 윗면에 걸치는 깊이 */
const CAKE_SINK = 2;

/** 접시와 그 위 케이크. 고르면 테두리를 두른다 */
export class PlateView extends Phaser.GameObjects.Container {
  private readonly selection: Phaser.GameObjects.Graphics;
  private readonly cake: CakeView;

  constructor(scene: Phaser.Scene, index: number) {
    super(scene, 0, 0);
    const centerX = plateCenterX(index);
    this.selection = new Phaser.GameObjects.Graphics(scene);
    // 테두리가 옆 접시나 간판에 걸치지 않게 누르는 영역 안쪽에 그린다
    drawHighlight(
      this.selection,
      expandRect(plateHitRect(index), { horizontal: -1, vertical: -1 }),
    );
    const stand = new Phaser.GameObjects.Image(scene, centerX, PLATE_TOP, SPRITE_KEYS.cakeStand);
    this.cake = new CakeView(scene, centerX, PLATE_TOP + CAKE_SINK);
    this.add([this.selection, stand.setOrigin(0.5, 0), this.cake]);
  }

  show(plate: Plate, isSelected: boolean): void {
    this.selection.setVisible(isSelected);
    this.cake.show(plate);
  }
}
