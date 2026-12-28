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
  NEIGHBOR_WORDS,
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
/** 이웃이 하는 말은 바쁜 중에도 읽을 수 있게 더 오래 둔다 */
export const NEIGHBOR_WORDS_MS = 1600;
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
type NeighborSpokeEvent = Extract<DayEvent, { readonly type: 'neighbor-spoke' }>;

/** 손님에게 날아가는 케이크나 냉차 */
interface Flight {
  /** 닿으면 뜰 이웃의 말. 없으면 null */
  words: string | null;
}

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
  /** 손님 자리마다 지금 떠 있는 글자. 이웃의 말은 번 돈과 함께 뜬다 */
  private readonly seatFloats = new Map<number, readonly PixelText[]>();
  /** 자리마다 날아가고 있는 것. 먼저 던진 것이 먼저 닿는다 */
  private readonly flights = new Map<number, readonly Flight[]>();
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
      case 'neighbor-spoke':
        this.hearNeighbor(event);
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
    const flight: Flight = { words: null };
    this.flights.set(seat, [...this.flightsTo(seat), flight]);
    fly(this.scene, item, {
      from,
      to: this.seatTop(seat),
      arcHeight: SERVE_ARC_HEIGHT,
      durationMs: CAKE_FLIGHT_MS,
      onArrive: () => {
        item.destroy();
        seatView?.release();
        this.flights.set(
          seat,
          this.flightsTo(seat).filter((other) => other !== flight),
        );
        if (flight.words !== null) this.floatWords(seat, flight.words, earned);
        else if (earned === null) this.floatOverSeat(seat, '냠!', TEXT_COLORS.normal);
        else this.floatOverSeat(seat, `+${earned}`, TEXT_COLORS.earned);
        if (earned !== null) this.throwCoins(this.seatTop(seat), earned);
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

  /**
   * 그 자리로 날아가는 것이 있으면 마지막 것이 닿을 때 말한다. 케이크를 받고 하는 말도,
   * 앞 손님이 방금 받고 나간 자리에 앉으며 하는 말도 그래야 번 돈 글자에 지워지지 않는다
   */
  private hearNeighbor({ seat, moment, neighbor }: NeighborSpokeEvent): void {
    const { name, words } = neighbor;
    const text = `${name}:${this.options.layout.wordsSeparator}${words[moment]}`;
    const flight = this.flightsTo(seat).at(-1);
    if (flight) flight.words = text;
    else this.floatWords(seat, text, null);
  }

  private flightsTo(seat: number): readonly Flight[] {
    return this.flights.get(seat) ?? [];
  }

  /** 누가 하는 말인지 적혀 있어서, 그 자리에 새 손님이 바로 앉아도 그대로 둔다. 번 돈은 말풍선을 피해 말 위에 띄운다 */
  private floatWords(seat: number, text: string, earned: number | null): void {
    this.clearSeat(seat);
    const { rise } = NEIGHBOR_WORDS;
    const x = this.seatX(seat);
    const bottom = floatingTextBottom(this.options.layout);
    const words = this.floatText(x, bottom, text, TEXT_COLORS.normal, {
      rise,
      durationMs: NEIGHBOR_WORDS_MS,
    });
    this.seatFloats.set(seat, [words]);
    if (earned === null) return;
    const moneyBottom = bottom - words.displayHeight + NEIGHBOR_WORDS.overlapWithMoney;
    const money = this.floatText(x, moneyBottom, `+${earned}`, TEXT_COLORS.earned, { rise });
    this.seatFloats.set(seat, [words, money]);
  }

  private floatOverSeat(seat: number, text: string, color: string): void {
    this.clearSeat(seat);
    const bottom = floatingTextBottom(this.options.layout);
    this.seatFloats.set(seat, [this.floatText(this.seatX(seat), bottom, text, color)]);
  }

  /** 잘못 냈다가 바로 맞게 내면 두 글자가 겹쳐 읽을 수 없다. 자리마다 마지막 것만 남긴다 */
  private clearSeat(seat: number): void {
    for (const label of this.seatFloats.get(seat) ?? []) label.setVisible(false);
  }

  /** 글자가 잠깐 떠올랐다가 사라진다. bottom은 글자 아래쪽이 시작하는 높이 */
  private floatText(
    x: number,
    bottom: number,
    text: string,
    color: string,
    { rise = FLOATING_TEXT_RISE, durationMs = FLOATING_TEXT_MS } = {},
  ): PixelText {
    const label = addPixelText(this.scene, { x, y: bottom, text, color, align: 'center' })
      .setOrigin(0.5, 1)
      .setStroke(TEXT_COLORS.outline, TEXT_OUTLINE_PX);
    this.scene.tweens.add({
      targets: label,
      y: bottom - rise,
      duration: durationMs,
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
