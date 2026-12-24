import Phaser from 'phaser';
import { eveningCuts } from '../core/alley/evening';
import { isPastLastDay, nextMorning } from '../core/alley/journey';
import { NO_UPGRADES } from '../data/upgrades';
import { journeyStore } from '../storage/journeyStore';
import { saveStore } from '../storage/saveStore';
import {
  goToAlley,
  goToAlleyEnd,
  goToTitle,
  readEvening,
  type EveningRequest,
  type ResumableScene,
} from './navigation';
import { Cutscene, lineCountOf } from './story/Cutscene';

/** 문을 닫은 뒤의 짧은 이야기. 다 보면 번 돈을 챙기고 다음 날 아침이 된다 */
export class EveningScene extends Phaser.Scene implements ResumableScene {
  private request: EveningRequest | null = null;
  private cutscene: Cutscene | null = null;

  constructor() {
    super('Evening');
  }

  init(data: unknown): void {
    this.request = readEvening(data);
    this.cutscene = null;
  }

  create(): void {
    // 어느 날 저녁인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.request) {
      goToTitle(this, 'second');
      return;
    }
    const { request } = this;
    const { pass, earned, resumeIndex } = request;
    journeyStore.keepEvening(pass.journey, earned);
    const cuts = eveningCuts(pass.journey.day);
    // 이야기가 없는 날이거나, 다 보고 나가려는 참에 화면을 돌렸다
    if ((resumeIndex ?? 0) >= lineCountOf(cuts)) {
      this.goNext(request);
      return;
    }
    this.cutscene = new Cutscene(this, {
      cuts,
      shopName: saveStore.data.shopName,
      decorLevel: NO_UPGRADES.decor,
      resumeIndex,
      onLeave: () => this.goNext(request),
    });
  }

  override update(_time: number, deltaMs: number): void {
    this.cutscene?.update(deltaMs);
  }

  resumeData(): object {
    if (!this.request || !this.cutscene) return this.request ?? {};
    const request: EveningRequest = { ...this.request, resumeIndex: this.cutscene.resumeIndex };
    return request;
  }

  private goNext({ pass, earned }: EveningRequest): void {
    const tomorrow = nextMorning(pass.journey, earned);
    if (isPastLastDay(tomorrow)) goToAlleyEnd(this, tomorrow);
    else goToAlley(this, tomorrow);
  }
}
