import Phaser from 'phaser';
import { markStorySeen } from '../core/story';
import { STORIES } from '../data/story';
import { saveStore } from '../storage/saveStore';
import {
  goToDaySelect,
  goToShopName,
  goToTitle,
  readStory,
  type ResumableScene,
  type StoryRequest,
} from './navigation';
import { Cutscene, lineCountOf } from './story/Cutscene';

export class StoryScene extends Phaser.Scene implements ResumableScene {
  private request: StoryRequest | null = null;
  private cutscene: Cutscene | null = null;

  constructor() {
    super('Story');
  }

  init(data: unknown): void {
    this.request = readStory(data);
    this.cutscene = null;
  }

  create(): void {
    // 무슨 이야기인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.request) {
      goToTitle(this);
      return;
    }
    const { request } = this;
    const { cuts } = STORIES[request.story];
    // 다 보고 나가려는 참에 화면을 돌렸다
    if (request.resumeIndex !== null && request.resumeIndex >= lineCountOf(cuts)) {
      markSeen(request);
      this.goNext(request);
      return;
    }
    this.cutscene = new Cutscene(this, {
      cuts,
      shopName: saveStore.data.shopName,
      decorLevel: saveStore.data.upgrades.decor,
      resumeIndex: request.resumeIndex,
      // 가게 이름 짓기는 인트로와 같은 곡을 쓴다
      keepsMusic: request.isNewGame,
      onEnd: () => markSeen(request),
      onLeave: () => this.goNext(request),
    });
  }

  override update(_time: number, deltaMs: number): void {
    this.cutscene?.update(deltaMs);
  }

  /** 화면을 돌려도 보던 대사부터 이어진다 */
  resumeData(): object {
    if (!this.request || !this.cutscene) return this.request ?? {};
    const request: StoryRequest = { ...this.request, resumeIndex: this.cutscene.resumeIndex };
    return request;
  }

  private goNext({ isNewGame }: StoryRequest): void {
    if (isNewGame) goToShopName(this, { isNewGame: true });
    else goToDaySelect(this);
  }
}

function markSeen({ story }: StoryRequest): void {
  saveStore.save(markStorySeen(saveStore.data, story));
}
