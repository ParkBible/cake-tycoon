import type Phaser from 'phaser';
import { NEW_JOURNEY } from '../core/alley/journey';
import { coinsIn, resumePointOf, type JourneySave } from '../core/alley/journeySave';
import { LAST_ALLEY_DAY } from '../data/alley/mainStories';
import { journeyStore } from '../storage/journeyStore';
import { saveStore } from '../storage/saveStore';
import {
  goToAlley,
  goToAlleyEnd,
  goToDaySelect,
  goToEvening,
  goToShopName,
  startNewGame,
  type Edition,
} from './navigation';

/** 타이틀에서 할 수 있는 것. 화면은 하나이고, 어느 판이냐에 따라 이어 갈 기록과 가는 곳만 다르다 */
export interface TitleChoices {
  /** 이어서 할 기록을 한 줄로 적은 것. 없으면 null */
  readonly progress: string | null;
  /** 창을 닫아도 기록이 남는지 */
  readonly isPersistent: boolean;
  readonly resume: () => void;
  /** 기록이 있으면 지우고 처음부터 한다 */
  readonly startOver: () => void;
}

export function titleChoicesOf(scene: Phaser.Scene, edition: Edition): TitleChoices {
  return edition === 'first' ? firstEdition(scene) : secondEdition(scene);
}

function firstEdition(scene: Phaser.Scene): TitleChoices {
  const { unlockedDay, coins, shopName } = saveStore.data;
  return {
    progress: saveStore.hasSave ? `${unlockedDay}일차 · 모은 돈 ${coins}` : null,
    isPersistent: saveStore.isPersistent,
    // 이름을 짓기 전에 창을 닫았거나 이름 짓기가 없던 때의 기록이면, 이름부터 짓고 이어서 한다
    resume: () => {
      if (shopName === null) goToShopName(scene, { isNewGame: false });
      else goToDaySelect(scene);
    },
    startOver: () => {
      saveStore.clear();
      startNewGame(scene);
    },
  };
}

function secondEdition(scene: Phaser.Scene): TitleChoices {
  const { saved } = journeyStore;
  const next = saved && resumeOf(scene, saved);
  return {
    progress: saved && next && `${next.when} · 모은 돈 ${coinsIn(saved)}`,
    isPersistent: journeyStore.isPersistent,
    resume: () => next?.go(),
    startOver: () => {
      journeyStore.clear();
      goToAlley(scene, NEW_JOURNEY);
    },
  };
}

/** 어디까지 했는지와 이어서 열 화면 */
function resumeOf(
  scene: Phaser.Scene,
  save: JourneySave,
): { readonly when: string; readonly go: () => void } {
  const { journey } = save;
  const point = resumePointOf(save);
  switch (point.kind) {
    case 'morning':
      return { when: `${journey.day}일차 아침`, go: () => goToAlley(scene, journey) };
    case 'evening':
      return {
        when: `${journey.day}일차 저녁`,
        go: () => goToEvening(scene, journey, point.earned),
      };
    case 'end':
      return { when: `${LAST_ALLEY_DAY}일을 다 지냈어요`, go: () => goToAlleyEnd(scene, journey) };
  }
}
