import { describe, expect, it } from 'vitest';
import { abilityHelp, helpWithAbilities, meetsNeed, raiseAbility } from '../../src/core/abilities';
import { dayConfigFor } from '../../src/core/economy';
import { ABILITY_IDS, MAX_ABILITY, STARTING_ABILITIES } from '../../src/data/abilities';
import { DAYS } from '../../src/data/days';
import { NO_UPGRADES } from '../../src/data/upgrades';

const [FIRST_DAY] = DAYS;
if (!FIRST_DAY) throw new Error('1일차가 없다');
const CONFIG = dayConfigFor(FIRST_DAY, NO_UPGRADES);

describe('능력치', () => {
  it('한 번에 하나씩 오르고 끝까지 오르면 멈춘다', () => {
    expect(raiseAbility(STARTING_ABILITIES, 'kindness').kindness).toBe(1);
    const full = { ...STARTING_ABILITIES, stamina: MAX_ABILITY };
    expect(raiseAbility(full, 'stamina').stamina).toBe(MAX_ABILITY);
  });

  it('필요한 만큼 되어야 할 수 있고, 필요한 것이 없으면 언제나 할 수 있다', () => {
    const need = { ability: 'dexterity', level: 2 } as const;
    expect(meetsNeed(STARTING_ABILITIES, null)).toBe(true);
    expect(meetsNeed(STARTING_ABILITIES, need)).toBe(false);
    expect(meetsNeed({ ...STARTING_ABILITIES, dexterity: 2 }, need)).toBe(true);
  });

  it('처음 능력치로는 장사가 1판과 똑같고 알릴 것도 없다', () => {
    expect(helpWithAbilities(CONFIG, STARTING_ABILITIES)).toEqual(CONFIG);
    expect(ABILITY_IDS.map((id) => abilityHelp(id, STARTING_ABILITIES))).toEqual([
      null,
      null,
      null,
    ]);
  });

  it('체력은 문 여는 시간을, 손재주는 케이크값을, 다정함은 팁을 늘린다', () => {
    const levels = { stamina: 7, dexterity: 3, kindness: 1 };
    const helped = helpWithAbilities(CONFIG, levels);
    expect(helped.durationMs).toBe(CONFIG.durationMs + 10_000);
    expect(helped.pricePerStep).toBe(CONFIG.pricePerStep + 2);
    expect(helped.tipPerHeart).toBeCloseTo(CONFIG.tipPerHeart + 0.4);
    expect(ABILITY_IDS.map((id) => abilityHelp(id, levels))).toEqual([
      '가게 문을 10초 더 열어요',
      '케이크값을 20% 더 받아요',
      '팁을 20% 더 받아요',
    ]);
  });
});
