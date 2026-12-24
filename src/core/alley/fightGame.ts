import {
  DODGE_FOR,
  FIGHT,
  type DodgeMove,
  type FightRules,
  type StrikeHeight,
} from '../../data/alley/fights';
import { hopHeight } from './hop';

/** 싸움이 지금 어디까지 왔는지. 숫자가 아니라 이것만 보고 그림과 말을 고른다 */
export type FightPhase =
  | { readonly kind: 'windup' | 'strike'; readonly height: StrikeHeight }
  | {
      readonly kind:
        'ready' | 'recover' | 'opening' | 'flick' | 'hurt' | 'down' | 'rescue' | 'over';
    };

/** 지금 숙이거나 뛴 것 */
interface Dodge {
  readonly move: DodgeMove;
  readonly lengthMs: number;
  readonly leftMs: number;
}

/** 화면이 소리를 내거나 흔들릴 일 */
export type FightEvent = 'dodged' | 'hurt' | 'downed' | 'rescued' | 'flicked';

/**
 * 피하고 딱밤을 놓는 싸움 한 판. 상대의 공격을 차례로 다 피하면 빈틈이 생기고, 그때 누르면 딱밤이 들어간다.
 * 져서 끝나는 일은 없다. 자꾸 주저앉으면 상대가 느려지고, 그래도 안 되면 보리가 달려와 빈틈을 만들어 준다
 */
export class FightGame {
  private now: FightPhase = { kind: 'ready' };
  private phaseMs = 0;
  private flicks = 0;
  /** 이번 빈틈까지 피한 공격 수 */
  private dodged = 0;
  private heartsLeft: number = FIGHT.hearts;
  private downs = 0;
  private hurts = 0;
  private dodging: Dodge | null = null;

  constructor(private readonly rules: FightRules) {}

  get phase(): FightPhase {
    return this.now;
  }

  /** 지금 단계가 얼마나 지났는지. 0에서 1까지 */
  get phaseProgress(): number {
    return Math.min(this.phaseMs / this.phaseLengthMs, 1);
  }

  get dodge(): DodgeMove | null {
    return this.dodging?.move ?? null;
  }

  /** 뛰어올라서 땅에서 뜬 높이 */
  get height(): number {
    if (this.dodging?.move !== 'jump') return 0;
    return hopHeight(this.dodging.leftMs / this.dodging.lengthMs, FIGHT.jumpHeight);
  }

  get hearts(): number {
    return this.heartsLeft;
  }

  get hitCount(): number {
    return this.flicks;
  }

  get goalCount(): number {
    return this.rules.rounds.length;
  }

  get isDone(): boolean {
    return this.now.kind === 'over';
  }

  /** 보리가 도와주러 왔는지 */
  get isRescued(): boolean {
    return this.downs >= FIGHT.downsUntilRescue;
  }

  /** 한 대도 안 맞았는지 */
  get isFlawless(): boolean {
    return this.hurts === 0;
  }

  /**
   * 숙이거나 뛴다. 하고 있던 것과 다르면 바로 바꾸고, 같아도 이번 공격이 닿기 전에 풀릴 것 같으면 다시 한다.
   * 움직였는지 돌려준다
   */
  tryDodge(move: DodgeMove): boolean {
    if (!['ready', 'recover', 'windup', 'strike'].includes(this.now.kind)) return false;
    if (this.dodging?.move === move && this.dodging.leftMs > this.msUntilLanding) return false;
    const lengthMs = Math.max(FIGHT.dodgeMs, this.msUntilLanding + FIGHT.graceMs);
    this.dodging = { move, lengthMs, leftMs: lengthMs };
    return true;
  }

  /** 빈틈에 딱밤을 놓는다. 들어갔는지 돌려준다 */
  tryFlick(): boolean {
    if (this.now.kind !== 'opening') return false;
    this.flicks += 1;
    this.enter({ kind: 'flick' });
    return true;
  }

  update(dtMs: number): readonly FightEvent[] {
    if (this.isDone) return [];
    const events: FightEvent[] = [];
    this.phaseMs += dtMs;
    while (this.phaseMs >= this.phaseLengthMs && !this.isDone) {
      const overMs = this.phaseMs - this.phaseLengthMs;
      const event = this.finishPhase();
      if (event) events.push(event);
      this.phaseMs = overMs;
    }
    if (this.dodging) {
      const leftMs = this.dodging.leftMs - dtMs;
      this.dodging = leftMs > 0 ? { ...this.dodging, leftMs } : null;
    }
    return events;
  }

  /** 이미 덤비기 시작한 공격이 닿기까지. 일찍 피했다고 맞지는 않게 이만큼은 피하고 있는다 */
  private get msUntilLanding(): number {
    const leftMs = this.phaseLengthMs - this.phaseMs;
    if (this.now.kind === 'windup') return leftMs + FIGHT.strikeMs;
    return this.now.kind === 'strike' ? leftMs : 0;
  }

  private get phaseLengthMs(): number {
    switch (this.now.kind) {
      case 'windup':
        return this.rules.windupMs * FIGHT.tiredScale ** this.downs;
      case 'opening':
        return this.rules.openingMs;
      case 'ready':
        return FIGHT.readyMs;
      case 'strike':
        return FIGHT.strikeMs;
      case 'recover':
        return FIGHT.recoverMs;
      case 'flick':
        return FIGHT.flickMs;
      case 'hurt':
        return FIGHT.hurtMs;
      case 'down':
        return FIGHT.downMs;
      case 'rescue':
        return FIGHT.rescueMs;
      case 'over':
        return Infinity;
    }
  }

  /** 다음 공격. 이번 것을 다 피했으면 null */
  private get nextStrike(): StrikeHeight | null {
    return this.rules.rounds[this.flicks]?.[this.dodged] ?? null;
  }

  private enter(phase: FightPhase): void {
    this.now = phase;
    this.phaseMs = 0;
    if (phase.kind !== 'windup' && phase.kind !== 'strike' && phase.kind !== 'recover') {
      this.dodging = null;
    }
  }

  private finishPhase(): FightEvent | null {
    const { now } = this;
    switch (now.kind) {
      case 'windup':
        this.enter({ kind: 'strike', height: now.height });
        return null;
      case 'strike':
        return this.land(now.height);
      case 'recover':
        this.attackOrOpen();
        return null;
      case 'down':
        this.heartsLeft = FIGHT.hearts;
        this.startRound();
        return null;
      case 'flick':
        if (this.flicks >= this.goalCount) this.enter({ kind: 'over' });
        else this.startRound();
        return null;
      case 'rescue':
        this.flicks = this.goalCount;
        this.enter({ kind: 'flick' });
        return 'flicked';
      // 빈틈을 놓치거나 맞으면 같은 공격을 처음부터 다시 한다
      case 'ready':
      case 'opening':
      case 'hurt':
        this.startRound();
        return null;
      case 'over':
        return null;
    }
  }

  private startRound(): void {
    this.dodged = 0;
    this.attackOrOpen();
  }

  private attackOrOpen(): void {
    const height = this.nextStrike;
    this.enter(height ? { kind: 'windup', height } : { kind: 'opening' });
  }

  /** 공격이 닿는 순간 */
  private land(height: StrikeHeight): FightEvent {
    if (this.dodge === DODGE_FOR[height]) {
      this.dodged += 1;
      this.enter({ kind: 'recover' });
      return 'dodged';
    }
    this.hurts += 1;
    this.heartsLeft -= 1;
    if (this.heartsLeft > 0) {
      this.enter({ kind: 'hurt' });
      return 'hurt';
    }
    this.downs += 1;
    if (this.isRescued) {
      this.enter({ kind: 'rescue' });
      return 'rescued';
    }
    this.enter({ kind: 'down' });
    return 'downed';
  }
}
