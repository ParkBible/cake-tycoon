import { UPGRADES, type UpgradeLevels } from '../../src/data/upgrades';

/** 상점에서 살 수 있는 것을 다 산 가게 */
export const ALL_UPGRADES: UpgradeLevels = {
  'oven-speed': UPGRADES['oven-speed'].length,
  'second-oven': UPGRADES['second-oven'].length,
  'third-plate': UPGRADES['third-plate'].length,
  'burn-warning': UPGRADES['burn-warning'].length,
  decor: UPGRADES.decor.length,
};
