import { describe, expect, it } from 'vitest';
import {
  buyInEvening,
  eveningItems,
  eveningOffer,
  eveningShopLine,
  windowSeatOf,
} from '../../../src/core/alley/eveningShop';
import { NEW_JOURNEY, type Journey } from '../../../src/core/alley/journey';
import { EVENING_GREETINGS, SEAT_COMPLETE } from '../../../src/data/alley/eveningShop';
import { SEAT_PIECES, SEAT_STEPS } from '../../../src/data/alley/windowSeat';
import { DAYS } from '../../../src/data/days';
import { SHOP_ALL_BOUGHT, SHOP_GREETING } from '../../../src/data/guide';
import { NO_UPGRADES, UPGRADES } from '../../../src/data/upgrades';

const RICH = 99_999;
const evening = (changes: Partial<Journey> = {}): Journey => ({
  ...NEW_JOURNEY,
  day: 2,
  coins: RICH,
  ...changes,
});

describe('저녁의 가게', () => {
  it('창가 자리는 민구가 "예약" 종이를 세운 다음 날부터 판다', () => {
    expect(eveningItems(evening({ day: 1 }))).not.toContain('window-seat');
    expect(eveningItems(evening({ day: 2 }))[0]).toBe('window-seat');
    const isReservedOn = (day: number) => windowSeatOf(evening({ day })).isReserved;
    expect([1, 2, 3].map(isReservedOn)).toEqual([false, true, true]);
  });

  it('타이머 경고는 시트가 타기 시작하는 날의 전날 저녁부터 판다', () => {
    const firstBurnDay = DAYS.findIndex(({ burnMs }) => burnMs !== null) + 1;
    const sellsWarningOn = (day: number) => eveningItems(evening({ day })).includes('burn-warning');
    expect(sellsWarningOn(firstBurnDay - 2)).toBe(false);
    expect(sellsWarningOn(firstBurnDay - 1)).toBe(true);
    expect(sellsWarningOn(DAYS.length)).toBe(true);
  });

  it('오븐과 접시는 1판의 상점과 같은 값에 산다', () => {
    const cost = UPGRADES['third-plate'][0]?.cost ?? 0;
    const bought = buyInEvening(evening({ coins: cost + 5 }), 'third-plate');
    expect(bought).toEqual(evening({ coins: 5, upgrades: { ...NO_UPGRADES, 'third-plate': 1 } }));
    expect(buyInEvening(evening({ coins: cost - 1 }), 'third-plate')).toBeNull();
  });

  it('창가 자리는 앞에서부터 하나씩 놓고, 다 놓으면 더 살 수 없다', () => {
    let journey = evening();
    for (const [level, piece] of SEAT_PIECES.entries()) {
      const { cost } = SEAT_STEPS[piece];
      expect(eveningOffer(journey, 'window-seat')).toMatchObject({
        step: SEAT_STEPS[piece],
        level,
      });
      expect(buyInEvening({ ...journey, coins: cost - 1 }, 'window-seat')).toBeNull();
      const next = buyInEvening(journey, 'window-seat');
      if (!next) throw new Error('창가 자리를 못 샀다');
      expect(next).toEqual({ ...journey, coins: journey.coins - cost, seatLevel: level + 1 });
      journey = next;
    }
    expect(eveningOffer(journey, 'window-seat').isSoldOut).toBe(true);
    expect(buyInEvening(journey, 'window-seat')).toBeNull();
  });

  it('새미는 날마다 다르게 인사하고, 할 말이 없는 날에는 1판의 상점처럼 인사한다', () => {
    EVENING_GREETINGS.forEach((greeting, index) =>
      expect(eveningShopLine(evening({ day: index + 1 }), null)).toBe(greeting),
    );
    expect(eveningShopLine(evening({ day: 99 }), null)).toBe(SHOP_GREETING);
  });

  it('누른 것의 다음 단계를 설명하고, 다 샀으면 그렇다고 말한다', () => {
    expect(eveningShopLine(evening({ seatLevel: 1 }), 'window-seat')).toBe(
      SEAT_STEPS.chairs.explanation,
    );
    expect(eveningShopLine(evening({ seatLevel: SEAT_PIECES.length }), 'window-seat')).toBe(
      SEAT_COMPLETE,
    );
    expect(eveningShopLine(evening(), 'decor')).toBe(UPGRADES.decor[0]?.explanation);
    const upgrades = { ...NO_UPGRADES, 'third-plate': 1 };
    expect(eveningShopLine(evening({ upgrades }), 'third-plate')).toBe(SHOP_ALL_BOUGHT);
  });
});
