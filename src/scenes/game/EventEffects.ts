import Phaser from 'phaser';
import type { DayEvent } from '../../core/day';
import { comboWord, type BigWordId } from '../../data/bigWords';
import { CAKE_FLIGHT_MS } from '../../data/effects';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { showBigWord } from '../../ui/bigWord';
import { fly, shakeScreen } from '../../ui/motion';
import { rectCenterX, spreadAround } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS } from '../../ui/theme';
import { CakeView } from './CakeView';
import type { SeatView } from './SeatView';
import {
  BUSY_WORD,
  FLOATING_TEXT,
  HUD_MONEY_CENTER,
  HUD_Y,
  PLATE_CAKE_BOTTOM,
  SERVED_CAKE_BOTTOM,
  ovenRect,
  plateCenterX,
  seatCenterX,
} from './layout';

const FLOATING_TEXT_MS = 700;
const RUSH_WORD_MS = 1800;
const COMBO_WORD_MS = 1000;

/** 접시에서 손님에게 던지듯 내준다 */
const CAKE_ARC_HEIGHT = 24;

/** 동전은 손님 앞에서 튀어 올랐다가 왼쪽 위 돈 글자로 날아간다 */
const COIN = {
  /** 번 돈이 이만큼 늘 때마다 하나 더. 팁을 많이 주는 손님은 한눈에 티가 난다 */
  moneyPerCoin: 10,
  maxCount: 6,
  gap: 12,
  /** 튀어 올랐을 때의 높이 */
  hopTop: 100,
  hopArcHeight: 16,
  hopMs: 220,
  flyMs: 300,
  /** 한꺼번에 뭉쳐 날아가지 않게 하나씩 늦게 나온다 */
  staggerMs: 40,
} as const;

/** 동전이 들어올 때 돈 글자가 살짝 뛴다 */
const MONEY_HOP = { height: 2, durationMs: 60 } as const;

export interface EventEffectsOptions {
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
  private bigWord: Phaser.GameObjects.Image | null = null;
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
      case 'rejected':
        this.floatOverSeat(event.seat, '이게 아니야!', TEXT_COLORS.angry);
        return;
      case 'customer-left':
        this.options.seats[event.seat]?.breakLastHeart();
        this.floatOverSeat(event.seat, '흥!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      case 'burnt': {
        const rect = ovenRect(event.oven);
        this.floatText(rectCenterX(rect), rect.top, '탔다!', TEXT_COLORS.angry);
        shakeScreen(this.scene);
        return;
      }
      case 'rush-started':
        this.showWord('rush-hour', RUSH_WORD_MS);
        return;
      case 'baked':
      case 'customer-arrived':
      case 'closing':
      case 'closed':
        return;
    }
  }

  private serveCake({ seat, plate, cake, earned, streak }: ServedEvent): void {
    const seatView = this.options.seats[seat];
    const flyingCake = this.scene.add.existing(new CakeView(this.scene, 0, 0));
    flyingCake.show(cake);
    this.flyingMoney += earned;
    // 규칙에서는 이미 떠난 손님이지만, 케이크가 닿을 때까지는 받을 사람이 보여야 한다
    seatView?.hold();
    fly(this.scene, flyingCake, {
      from: { x: plateCenterX(plate), y: PLATE_CAKE_BOTTOM },
      to: { x: this.seatX(seat), y: SERVED_CAKE_BOTTOM },
      arcHeight: CAKE_ARC_HEIGHT,
      durationMs: CAKE_FLIGHT_MS,
      onArrive: () => {
        flyingCake.destroy();
        seatView?.release();
        this.floatOverSeat(seat, `+${earned}`, TEXT_COLORS.earned);
        this.throwCoins(seat, earned);
        const word = comboWord(streak);
        if (word) this.showWord(word, COMBO_WORD_MS);
      },
    });
  }

  private throwCoins(seat: number, earned: number): void {
    const count = Phaser.Math.Clamp(Math.round(earned / COIN.moneyPerCoin), 1, COIN.maxCount);
    const from = { x: this.seatX(seat), y: SERVED_CAKE_BOTTOM };
    spreadAround(from.x, count, COIN.gap).forEach((x, index) => {
      const coin = this.scene.add.image(from.x, from.y, SPRITE_KEYS.coin);
      const top = { x, y: COIN.hopTop };
      fly(this.scene, coin, {
        from,
        to: top,
        arcHeight: COIN.hopArcHeight,
        durationMs: COIN.hopMs,
        delayMs: index * COIN.staggerMs,
        onArrive: () =>
          fly(this.scene, coin, {
            from: top,
            to: HUD_MONEY_CENTER,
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
    const { moneyText } = this.options;
    moneyText.setY(HUD_Y - MONEY_HOP.height);
    this.scene.time.delayedCall(MONEY_HOP.durationMs, () => moneyText.setY(HUD_Y));
  }

  /** 같은 자리에 뜨는 말이라 겹치면 읽을 수 없다. 나중 것만 남긴다 */
  private showWord(word: BigWordId, durationMs: number): void {
    this.bigWord?.setVisible(false);
    this.bigWord = showBigWord(this.scene, word, { ...BUSY_WORD, durationMs });
  }

  /** 잘못 냈다가 바로 맞게 내면 두 글자가 겹쳐 읽을 수 없다. 자리마다 마지막 것만 남긴다 */
  private floatOverSeat(seat: number, text: string, color: string): void {
    this.seatFloats.get(seat)?.setVisible(false);
    const label = this.floatText(this.seatX(seat), FLOATING_TEXT.bottom, text, color);
    this.seatFloats.set(seat, label);
  }

  /** 글자가 잠깐 떠올랐다가 사라진다. bottom은 글자 아래쪽이 시작하는 높이 */
  private floatText(x: number, bottom: number, text: string, color: string): PixelText {
    const label = addPixelText(this.scene, { x, y: bottom, text, color }).setOrigin(0.5, 1);
    this.scene.tweens.add({
      targets: label,
      y: bottom - FLOATING_TEXT.rise,
      duration: FLOATING_TEXT_MS,
      ease: 'Quad.easeOut',
      onComplete: () => label.destroy(),
    });
    return label;
  }

  private seatX(seat: number): number {
    return seatCenterX(seat, this.options.seats.length);
  }
}

type ServedEvent = Extract<DayEvent, { readonly type: 'served' }>;
