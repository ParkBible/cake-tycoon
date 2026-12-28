/** 오른쪽이면 1, 왼쪽이면 -1 */
export type Heading = 1 | -1;

export interface WalkRange {
  readonly min: number;
  readonly max: number;
}

/** 골목을 옆으로 걷는 사람이나 동물. 자리만 알고, 어떤 모습인지는 모른다 */
export class Walker {
  private currentX: number;
  private currentHeading: Heading;
  /** 가고 있는 자리. 서 있으면 null */
  private goalX: number | null = null;
  /** 방향키를 누르고 있는 쪽. 떼면 null */
  private steering: Heading | null = null;

  constructor(
    startX: number,
    private readonly range: WalkRange,
    heading: Heading = 1,
  ) {
    this.currentX = startX;
    this.currentHeading = heading;
  }

  get x(): number {
    return this.currentX;
  }

  get heading(): Heading {
    return this.currentHeading;
  }

  get isWalking(): boolean {
    return this.goalX !== null || this.steering !== null;
  }

  /** 가고 있는 자리까지 남은 거리. 서 있거나 방향키로 걸으면 0 */
  get distanceLeft(): number {
    return this.goalX === null ? 0 : Math.abs(this.goalX - this.currentX);
  }

  walkTo(x: number): void {
    this.steering = null;
    const goalX = this.clamp(x);
    this.goalX = goalX === this.currentX ? null : goalX;
  }

  /** 누르고 있는 동안 그쪽으로 걷는다. 가던 곳이 있었으면 잊는다 */
  steer(heading: Heading | null): void {
    if (heading !== null) this.goalX = null;
    this.steering = heading;
  }

  stop(): void {
    this.goalX = null;
    this.steering = null;
  }

  face(x: number): void {
    if (x !== this.currentX) this.currentHeading = x > this.currentX ? 1 : -1;
  }

  /** 가던 데가 있으면 거기로 바로 옮긴다 */
  arrive(): void {
    if (this.goalX === null) return;
    this.face(this.goalX);
    this.moveTo(this.goalX);
  }

  /** 걷지 않고 바로 옮긴다 */
  moveTo(x: number): void {
    this.stop();
    this.currentX = this.clamp(x);
  }

  update(dtMs: number, speedPxPerSec: number): void {
    const goalX = this.steering === null ? this.goalX : this.steering * Infinity;
    if (goalX === null) return;
    const left = goalX - this.currentX;
    this.currentHeading = left >= 0 ? 1 : -1;
    const stride = (speedPxPerSec * dtMs) / 1000;
    if (Math.abs(left) <= stride) {
      this.currentX = goalX;
      this.goalX = null;
      return;
    }
    this.currentX = this.clamp(this.currentX + this.currentHeading * stride);
  }

  private clamp(x: number): number {
    return Math.min(Math.max(x, this.range.min), this.range.max);
  }
}
