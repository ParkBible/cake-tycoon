import type { LemonShade, ZestRules } from '../../data/alley/prep';

/**
 * 강판에 문지르거나 레몬을 돌렸을 때 벌어지는 일. grated는 한 번 문지른 순간, peeled는 노란 껍질만 갈고 돌린 것,
 * unripe는 덜 갈고 돌리려던 것, pithy는 하얀 속까지 간 것
 */
export type ZestEvent = 'grated' | 'peeled' | 'unripe' | 'pithy';

const MS_PER_SEC = 1000;

/** 레몬을 강판에 문지르다가, 노란 껍질이 다 갈리면 하얀 속이 나오기 전에 돌린다. 깔끔하게 간 면마다 별이 하나 */
export class ZestGame {
  /** 다 간 면마다 한 번에 알맞게 갈았는지 */
  private readonly faces: boolean[] = [];
  /** 문질렀지만 아직 덜 갈린 만큼 */
  private pendingStrokes = 0;
  private grated = 0;
  /** 레몬이 강판 왼쪽 끝에서 얼마나 떨어져 있는지. 한 번 문지르는 거리가 1이다 */
  private slidTo: number;
  private turningMs = 0;
  private hasHurried = false;
  /** 마지막 면까지 갈고 돌아가는 동안에도 그 면을 보여 준다 */
  private turningShade: LemonShade | null = null;
  private events: ZestEvent[] = [];
  private elapsedMs = 0;

  constructor(
    private readonly rules: ZestRules,
    private readonly limitMs: number,
  ) {
    this.slidTo = rules.graterStrokes / 2;
  }

  /** 레몬을 강판 위에서 옆으로 민다. 왼쪽은 음수다. 강판 끝에 닿으면 되돌아와야 또 갈린다 */
  slide(strokes: number): void {
    const { graterStrokes, maxPendingStrokes } = this.rules;
    const before = this.slidTo;
    this.slidTo = Math.max(0, Math.min(graterStrokes, before + strokes));
    if (this.isTurning) return;
    const rubbed = Math.abs(this.slidTo - before);
    this.pendingStrokes = Math.min(maxPendingStrokes, this.pendingStrokes + rubbed);
  }

  /** 레몬이 강판 어디쯤에 있는지. 왼쪽 끝이 0, 오른쪽 끝이 1 */
  get slidePart(): number {
    return this.slidTo / this.rules.graterStrokes;
  }

  /** 레몬을 돌려서 다음 면을 간다. 덜 갈았으면 안 돌아가고, 그 면의 별을 잃는다. 안 그러면 마구 눌러도 된다 */
  turn(): void {
    // 아직 손도 안 댄 면이면 대사를 넘기던 손이 한 번 더 누른 것이다
    if (this.isTurning || this.isDone || this.grated === 0) return;
    if (this.shade === 'yellow' || this.shade === 'fading') {
      this.hasHurried = true;
      this.events.push('unripe');
      return;
    }
    this.finishFace(!this.hasHurried, 'peeled');
  }

  /** 지금 갈리는 면의 빛깔. 돌아가는 동안에는 방금 간 면이다 */
  get shade(): LemonShade {
    if (this.turningShade !== null) return this.turningShade;
    const face = this.rules.faces[this.faces.length];
    if (!face || this.grated >= face.pith) return 'pith';
    if (this.grated >= face.ready) return 'ready';
    return this.grated >= face.ready * this.rules.fadingPart ? 'fading' : 'yellow';
  }

  /** 다 간 면마다 별을 받았는지 */
  get cleanFaces(): readonly boolean[] {
    return this.faces;
  }

  get faceCount(): number {
    return this.rules.faces.length;
  }

  get isTurning(): boolean {
    return this.turningMs > 0;
  }

  /** 얼마나 돌아갔는지. 0에서 1까지이고, 돌리는 중이 아니면 0이다 */
  get turnProgress(): number {
    return this.isTurning ? 1 - this.turningMs / this.rules.turnMs : 0;
  }

  /** 이 면을 덜 간 채로 돌리려고 했는지. 그러면 이 면에서는 별을 못 받는다 */
  get isHurried(): boolean {
    return this.hasHurried;
  }

  get stars(): number {
    return this.faces.filter((isClean) => isClean).length;
  }

  get isDone(): boolean {
    return this.faces.length === this.faceCount && !this.isTurning;
  }

  update(dtMs: number): readonly ZestEvent[] {
    if (!this.isDone) this.advance(dtMs);
    const { events } = this;
    this.events = [];
    return events;
  }

  private advance(dtMs: number): void {
    this.elapsedMs += dtMs;
    if (this.elapsedMs >= this.limitMs) {
      while (this.faces.length < this.faceCount) this.faces.push(false);
      this.turningMs = 0;
    } else if (this.isTurning) {
      this.turningMs = Math.max(0, this.turningMs - dtMs);
      if (!this.isTurning) this.turningShade = null;
    } else {
      this.grate(Math.min(this.pendingStrokes, (this.rules.maxStrokesPerSec * dtMs) / MS_PER_SEC));
    }
  }

  private grate(strokes: number): void {
    const before = Math.floor(this.grated);
    this.grated += strokes;
    this.pendingStrokes -= strokes;
    if (Math.floor(this.grated) > before) this.events.push('grated');
    if (this.shade === 'pith') this.finishFace(false, 'pithy');
  }

  private finishFace(isClean: boolean, event: ZestEvent): void {
    this.turningShade = this.shade;
    this.faces.push(isClean);
    this.grated = 0;
    this.pendingStrokes = 0;
    this.hasHurried = false;
    this.turningMs = this.rules.turnMs;
    this.events.push(event);
  }
}
