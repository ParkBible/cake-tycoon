import { JOURNEY_KEY } from '../config';
import type { Journey } from '../core/alley/journey';
import {
  journeySaveOf,
  parseJourneySave,
  serializeJourneySave,
  type JourneySave,
} from '../core/alley/journeySave';
import { readStartDay } from '../debug/urlOptions';
import { RecordStore } from './recordStore';
import { browserStorage, type TextStorage } from './safeStorage';

/** 2판의 진행 기록. 매 프레임 불러도 되게, 기록이 그대로면 다시 적지 않는다 */
export class JourneyStore extends RecordStore<JourneySave> {
  constructor(storage: TextStorage | null) {
    super(storage, {
      key: JOURNEY_KEY,
      parse: parseJourneySave,
      serialize: serializeJourneySave,
    });
  }

  /** 아침에 여기까지 했다. 하던 이야기나 놀이는 마쳐야 기록에 들어온다 */
  keepMorning(journey: Journey): void {
    this.keep(journey, null);
  }

  /**
   * 장사를 마치고 earned만큼 벌었다. 그날 장사를 다시 하면 마지막에 번 돈만 남는다.
   * 저녁에 번 돈을 챙긴 뒤로는 journey에 다 들어 있으니 0을 넘긴다
   */
  keepEvening(journey: Journey, earned: number): void {
    this.keep(journey, earned);
  }

  private keep(journey: Journey, earned: number | null): void {
    const { saved } = this;
    if (saved?.journey === journey && saved.earned === earned) return;
    this.save(journeySaveOf(journey, earned));
  }
}

// 주소에 날짜를 적어 뒷날을 구경할 때는 하던 기록을 덮어쓰지 않게 저장하지 않는다
export const journeyStore = new JourneyStore(readStartDay() === null ? browserStorage() : null);
