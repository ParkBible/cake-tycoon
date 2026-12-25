import Phaser from 'phaser';
import { HEART_FILL_MS } from '../../data/effects';
import { HEART_ROW, HeartRow } from '../../ui/HeartRow';
import { drawPanel } from '../../ui/shapes';
import { toScreenPixel } from './WalkerImage';

const HOP = { heightPx: 5, durationMs: 260 } as const;
const SHOW_MS = 2400;
/** 어떤 배경 앞에서도 하트가 보이게 까는 판 */
const PLATE_PADDING = { x: 4, y: 3 } as const;

/** 이웃의 하트가 하나 차는 것을 그 이웃의 머리 위에 잠깐 보여 준다. 어디까지 찼는지 먼저 보여 주고 하나를 더 채운다. x는 가운데, y는 하트 아래쪽 */
export class HeartPop extends Phaser.GameObjects.Container {
  private shownMs = 0;
  private readonly row: HeartRow;

  constructor(
    scene: Phaser.Scene,
    private readonly heartCount: number,
  ) {
    super(scene);
    const left = -Math.floor(HEART_ROW.width / 2);
    this.row = new HeartRow(scene, left, -HEART_ROW.height).show(heartCount - 1);
    const plate = new Phaser.GameObjects.Graphics(scene);
    drawPanel(
      plate,
      {
        left: left - PLATE_PADDING.x,
        top: -HEART_ROW.height - PLATE_PADDING.y,
        width: HEART_ROW.width + PLATE_PADDING.x * 2,
        height: HEART_ROW.height + PLATE_PADDING.y * 2,
      },
      'card',
    );
    this.add([plate, this.row]);
  }

  get isOver(): boolean {
    return this.shownMs >= SHOW_MS;
  }

  render(deltaMs: number): void {
    this.shownMs += deltaMs;
    const sinceFilled = this.shownMs - HEART_FILL_MS;
    if (sinceFilled < 0) return;
    const progress = Math.min(sinceFilled / HOP.durationMs, 1);
    this.row.show(this.heartCount, toScreenPixel(Math.sin(Math.PI * progress) * HOP.heightPx));
  }
}
