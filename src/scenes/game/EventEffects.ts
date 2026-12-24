import Phaser from 'phaser';
import type { DayEvent } from '../../core/day';
import { comboWord } from '../../data/bigWords';
import { CAKE_FLIGHT_MS } from '../../data/effects';
import { GLASS_STEPS } from '../../data/glass';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import type { Point } from '../../ui/arc';
import { showBigWord } from '../../ui/bigWord';
import { fly, shakeScreen } from '../../ui/motion';
import { rectCenterX, spreadAround } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, TEXT_OUTLINE_PX } from '../../ui/theme';
import { CakeView } from './CakeView';
import type { SeatView } from './SeatView';
import {
  FLOATING_TEXT_RISE,
  comboWordPlace,
  floatingTextBottom,
  ovenRect,
  plateCakeBottom,
  plateCenterX,
  rushWordPlace,
  seatCenterX,
  teaGlassPlace,
  type KitchenLayout,
} from './layout';

const FLOATING_TEXT_MS = 700;
const RUSH_WORD_MS = 1800;
const COMBO_WORD_MS = 1000;

/** 손님에게 던지듯 내준다 */
const SERVE_ARC_HEIGHT = 24;

/** 동전은 손님이나 부탁 쪽지 앞에서 튀어 올랐다가 왼쪽 위 돈 글자로 날아간다 */
const COIN = {
  /** 번 돈이 이만큼 늘 때마다 하나 더. 숫자를 읽지 않아도 많이 벌었는지 보인다 */
  moneyPerCoin: 10,
  /** 더 많으면 손님을 가린다 */
  maxCount: 6,
  gap: 12,
  /** 나온 자리에서 튀어 오르는 높이 */
  hopHeight: 30,
  hopArcHeight: 16,
  hopMs: 220,
  flyMs: 300,
  /** 한꺼번에 뭉쳐 날아가지 않게 하나씩 늦게 나온다 */
  staggerMs: 40,
} as const;

/** 동전이 날아가 들어가는 자리. 돈 글자의 왼쪽 위에서 첫 글자 가운데까지 */
const MONEY_CENTER = { x: 6, y: 7 } as const;
/** 동전이 들어올 때 돈 글자가 살짝 뛴다 */
const MONEY_HOP = { height: 2, durationMs: 60 } as const;

type ServedEvent = Extract<DayEvent, { readonly type: 'served' }>;
type TeaServedEvent = Extract<DayEvent, { readonly type: 'tea-served' }>;

export interface EventEffectsOptions {
  readonly layout: KitchenLayout;
  readonly seats: readonly SeatView[];
  /** 동전이 날아가 들어가는 글자 */
  readonly moneyText: PixelText;
}

/**
 * 장사 중에 일어난 일을 보여 주는 움직임. 그 일은 이미 Day가 정해 끝냈고, 여기서는 보여 주기만 한다.
 * 누르는 것을 막지 않는다
 */
export class EventEffects {
  /** 손님 자리마다 지금 떠 있는 글자 */
  private readonly seatFloats = new Map<number, PixelText>();
  private rushWord: Phaser.GameObjects.Image | null = null;
  private comboWord: Phaser.GameObjects.Image | null = null;
  private flyingMoney = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly options: EventEffectsOptions,
  ) {}

  /** 이미 벌었지만 동전이 아직 날아가는 중인 돈. 돈 글자는 동전이 닿아야 오른다 */
  get moneyInFlight(): number {
    return this.flyingMoney;
  }

  play(event: DayEvent): void {
    switch (event.type) {
      case 'served':
        this.serveCake(event);
        return;
      case 'tea-served':
        this.serveTea(event);
        return;
      case 'tea-spilled': {
        const { centerX } = teaGlassPlace(this.options.layout);
        this.floatText(centerX, this.options.layout.teaCard.top, '넘쳤다!', TEXT_COLORS.angry);
        return;
      }
      case 'rejected':
        this.floatOverSeat(event.seat, '이게 아니야!', TEXT_COLORS.angry);
        return;
      case 'customer-left':
        this.options.seats[event.seat]?.breakLastHeart();
        this.floatOverSeat(event.seat, '흥!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      case 'scary-arrived':
        this.floatOverSeat(event.seat, '털썩!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      case 'glared':
        this.options.seats[event.seat]?.flinch();
        this.floatOverSeat(event.seat, '찌릿!', TEXT_COLORS.accent);
        return;
      case 'shooed':
        this.floatOverSeat(event.seat, '히익!', TEXT_COLORS.earned);
        return;
      case 'scary-left':
        this.floatOverSeat(event.seat, '…쳇.', TEXT_COLORS.normal);
        return;
      case 'sneaking':
        this.floatOverSeat(event.seat, '튄다! 잡아!', TEXT_COLORS.angry);
        return;
      case 'caught':
        this.flyingMoney += event.earned;
        this.floatOverSeat(event.seat, `잡았다! +${event.earned}`, TEXT_COLORS.earned);
        this.throwCoins(this.seatTop(event.seat), event.earned);
        return;
      case 'escaped':
        this.floatOverSeat(event.seat, '먹튀!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      case 'burnt': {
        const rect = ovenRect(this.options.layout, event.oven);
        this.floatText(rectCenterX(rect), rect.top, '탔다!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      }
      case 'rush-started':
        this.announceRush();
        return;
      case 'favor-done':
        this.payForFavor(event.reward);
        return;
      case 'favor-failed':
      case 'baked':
      case 'tea-rising':
      case 'tea-enough':
      case 'customer-arrived':
      case 'rush-ended':
      case 'closing':
      case 'closed':
        return;
    }
  }

  private serveCake(event: ServedEvent): void {
    const { layout } = this.options;
    const flyingCake = this.scene.add.existing(new CakeView(this.scene, 0, 0));
    flyingCake.show(event.cake);
    const from = { x: plateCenterX(layout, event.plate), y: plateCakeBottom(layout) };
    this.throwToSeat(flyingCake, from, event);
  }

  private serveTea(event: TeaServedEvent): void {
    const { centerX, bottom } = teaGlassPlace(this.options.layout);
    const glass = this.scene.add
      .image(centerX, bottom, SPRITE_KEYS.teaGlass(GLASS_STEPS))
      .setOrigin(0.5, 1);
    this.throwToSeat(glass, { x: centerX, y: bottom }, event);
  }

  /** 케이크나 냉차가 손님에게 날아가고, 닿으면 돈이 튀어나온다 */
  private throwToSeat(
    item: CakeView | Phaser.GameObjects.Image,
    from: Point,
    { seat, earned, streak }: Pick<ServedEvent, 'seat' | 'earned' | 'streak'>,
  ): void {
    const seatView = this.options.seats[seat];
    this.flyingMoney += earned ?? 0;
    // 규칙에서는 이미 받은 것이지만, 닿을 때까지는 받을 손님과 주문이 그대로 보여야 한다
    seatView?.hold();
    fly(this.scene, item, {
      from,
      to: this.seatTop(seat),
      arcHeight: SERVE_ARC_HEIGHT,
      durationMs: CAKE_FLIGHT_MS,
      onArrive: () => {
        item.destroy();
        seatView?.release();
        if (earned === null) this.floatOverSeat(seat, '냠!', TEXT_COLORS.normal);
        else {
          this.floatOverSeat(seat, `+${earned}`, TEXT_COLORS.earned);
          this.throwCoins(this.seatTop(seat), earned);
        }
        this.announceCombo(streak);
      },
    });
  }

  /** 쪽지에서 동전이 튀어나온다. 해냈다는 말은 쪽지에 뜨니 떠오르는 글자는 띄우지 않는다. 동전에 가려 읽을 수도 없다 */
  private payForFavor(reward: number): void {
    const { rect } = this.options.layout.favorCard;
    this.flyingMoney += reward;
    this.throwCoins({ x: rectCenterX(rect), y: rect.top }, reward);
  }

  private throwCoins(from: Point, earned: number): void {
    const count = Phaser.Math.Clamp(Math.round(earned / COIN.moneyPerCoin), 1, COIN.maxCount);
    const { moneyText } = this.options.layout;
    const moneyCenter = { x: moneyText.x + MONEY_CENTER.x, y: moneyText.y + MONEY_CENTER.y };
    spreadAround(from.x, count, COIN.gap).forEach((x, index) => {
      const coin = this.scene.add.image(from.x, from.y, SPRITE_KEYS.coin);
      const top = { x, y: from.y - COIN.hopHeight };
      fly(this.scene, coin, {
        from,
        to: top,
        arcHeight: COIN.hopArcHeight,
        durationMs: COIN.hopMs,
        delayMs: index * COIN.staggerMs,
        onArrive: () =>
          fly(this.scene, coin, {
            from: top,
            to: moneyCenter,
            arcHeight: 0,
            durationMs: COIN.flyMs,
            ease: 'Quad.easeIn',
            onArrive: () => {
              coin.destroy();
              // 첫 동전이 닿을 때 다 오른다. 하나씩 나눠 올리면 얼마를 벌었는지 읽기 어렵다
              if (index === 0) this.flyingMoney -= earned;
              this.hopMoney();
            },
          }),
      });
    });
  }

  private hopMoney(): void {
    const { moneyText, layout } = this.options;
    const { y } = layout.moneyText;
    moneyText.setY(y - MONEY_HOP.height);
    this.scene.time.delayedCall(MONEY_HOP.durationMs, () => moneyText.setY(y));
  }

  // 두 말은 같은 높이에 떠서 겹치면 읽을 수 없다. 콤보는 왼쪽 위 글자와 소리로도 알 수 있으니 러시아워에 양보한다

  private announceRush(): void {
    this.comboWord?.setVisible(false);
    this.rushWord = showBigWord(this.scene, 'rush-hour', {
      ...rushWordPlace(this.options.layout),
      durationMs: RUSH_WORD_MS,
    });
  }

  private announceCombo(streak: number): void {
    const word = comboWord(streak);
    if (!word || this.rushWord?.active) return;
    this.comboWord = showBigWord(this.scene, word, {
      ...comboWordPlace(this.options.layout),
      durationMs: COMBO_WORD_MS,
    });
  }

  /** 잘못 냈다가 바로 맞게 내면 두 글자가 겹쳐 읽을 수 없다. 자리마다 마지막 것만 남긴다 */
  private floatOverSeat(seat: number, text: string, color: string): void {
    this.seatFloats.get(seat)?.setVisible(false);
    const bottom = floatingTextBottom(this.options.layout);
    const label = this.floatText(this.seatX(seat), bottom, text, color);
    this.seatFloats.set(seat, label);
  }

  /** 글자가 잠깐 떠올랐다가 사라진다. bottom은 글자 아래쪽이 시작하는 높이 */
  private floatText(x: number, bottom: number, text: string, color: string): PixelText {
    const label = addPixelText(this.scene, { x, y: bottom, text, color })
      .setOrigin(0.5, 1)
      .setStroke(TEXT_COLORS.outline, TEXT_OUTLINE_PX);
    this.scene.tweens.add({
      targets: label,
      y: bottom - FLOATING_TEXT_RISE,
      duration: FLOATING_TEXT_MS,
      ease: 'Quad.easeOut',
      onUpdate: () => label.setY(Math.round(label.y)),
      onComplete: () => label.destroy(),
    });
    return label;
  }

  /** 케이크가 닿고 동전이 튀어나오는 카운터 위 */
  private seatTop(seat: number): Point {
    return { x: this.seatX(seat), y: this.options.layout.counterTop };
  }

  private seatX(seat: number): number {
    return seatCenterX(this.options.layout, seat);
  }
}
