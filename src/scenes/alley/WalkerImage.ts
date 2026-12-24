import Phaser from 'phaser';
import type { Heading } from '../../core/alley/walker';
import type { AlleyPersonId, WalkFrame } from '../../data/alley/cast';
import { STORY_STAGE_SCALE } from '../../config';
import { SPRITE_KEYS } from '../../ui/sprites';

/** 걷는 그림을 넘기는 차례. 두 발이 모이는 그림을 사이마다 끼운다 */
const WALK_CYCLE: readonly WalkFrame[] = [1, 2, 3, 2];
/** 그림 한 장을 보여 주는 동안 나아가는 거리. 빨리 걸으면 발도 빨리 움직인다 */
const STRIDE_PX = 9;

export interface WalkerLook {
  readonly stand: string;
  readonly walk: (frame: WalkFrame) => string;
}

export const personLook = (id: AlleyPersonId): WalkerLook => ({
  stand: SPRITE_KEYS.alleyPerson(id, 'stand'),
  walk: (frame) => SPRITE_KEYS.alleyPerson(id, `walk-${frame}`),
});

export interface WalkerPlace {
  readonly x: number;
  readonly heading: Heading;
  readonly isWalking?: boolean;
}

/** 골목을 오가는 사람이나 동물의 그림. 오른쪽을 보는 그림을 뒤집어 왼쪽으로도 걷는다 */
export class WalkerImage extends Phaser.GameObjects.Image {
  private walkedPx = 0;

  constructor(
    scene: Phaser.Scene,
    public look: WalkerLook,
    /** 땅을 디딘 발끝의 높이 */
    public feetY: number,
  ) {
    super(scene, 0, feetY, look.stand);
    this.setOrigin(0.5, 1);
  }

  /** height는 땅에서 뜬 높이 */
  show({ x, heading, isWalking = false }: WalkerPlace, height = 0): void {
    const nextX = toScreenPixel(x);
    this.walkedPx = isWalking ? this.walkedPx + Math.abs(nextX - this.x) : 0;
    this.setPosition(nextX, toScreenPixel(this.feetY - height)).setFlipX(heading < 0);
    const step = Math.floor(this.walkedPx / STRIDE_PX) % WALK_CYCLE.length;
    this.setTexture(isWalking ? this.look.walk(WALK_CYCLE[step] ?? 2) : this.look.stand);
  }
}

/** 키워서 보여 줘도 도트가 화면 픽셀에 딱 맞는 가장 가까운 자리 */
export function toScreenPixel(value: number): number {
  return Math.round(value * STORY_STAGE_SCALE) / STORY_STAGE_SCALE;
}
