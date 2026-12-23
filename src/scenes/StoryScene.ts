import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { fillShopName } from '../core/shopName';
import { markStorySeen } from '../core/story';
import { SPEAKER_NAMES, STORIES, type StoryCut } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { TextButton } from '../ui/TextButton';
import { faceOf } from '../ui/faces';
import type { Rect } from '../ui/rect';
import { goToDaySelect, goToShopName, goToTitle, readStory, type StoryRequest } from './navigation';
import { drawStage } from './story/placeholderStage';

const SKIP: Rect = { left: GAME_WIDTH - 92, top: 12, width: 80, height: 24 };
const SKIP_HIT_PADDING = { horizontal: 12, vertical: 10 } as const;
const LEAVE_FADE_MS = 300;

interface Show {
  readonly talk: Talk;
  /** 대사마다 그때의 장면 */
  readonly cuts: readonly StoryCut[];
  readonly stage: Phaser.GameObjects.Graphics;
}

export class StoryScene extends Phaser.Scene {
  private request: StoryRequest | null = null;
  private show: Show | null = null;
  /** 지금 그려 둔 장면. 장면이 바뀔 때만 다시 그린다 */
  private drawnCut: StoryCut | null = null;
  private isLeaving = false;

  constructor() {
    super('Story');
  }

  init(data: unknown): void {
    this.request = readStory(data);
    this.show = null;
    this.drawnCut = null;
    this.isLeaving = false;
  }

  create(): void {
    // 무슨 이야기인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.request) {
      goToTitle(this);
      return;
    }
    const stage = this.add.graphics();
    const pages = STORIES[this.request.story].cuts.flatMap((cut) =>
      cut.lines.map((line) => ({ cut, line })),
    );
    const talk = new Talk(
      this,
      pages.map(({ cut, line }) => ({
        name: line.speaker && SPEAKER_NAMES[line.speaker],
        face: faceOf(line, cut.backdrop),
        text: fillShopName(line.text, saveStore.data.shopName),
      })),
    );
    this.show = { talk, cuts: pages.map(({ cut }) => cut), stage };

    this.add.existing(
      new TextButton(this, {
        rect: SKIP,
        label: '건너뛰기',
        onPress: () => this.leave(),
        hitPadding: SKIP_HIT_PADDING,
      }),
    );
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.show || this.isLeaving) return;
    const { talk, cuts, stage } = this.show;
    talk.update(deltaMs);

    const cut = cuts[talk.lineIndex];
    if (!cut) {
      this.leave();
      return;
    }
    if (cut !== this.drawnCut) {
      drawStage(stage, cut);
      this.drawnCut = cut;
    }
  }

  /** 대사를 빠르게 넘기던 손이 다음 화면의 버튼까지 누르지 않게, 입력을 막고 잠깐 어두워진 뒤에 옮긴다 */
  private leave(): void {
    if (!this.request || this.isLeaving) return;
    const { story, isNewGame } = this.request;
    this.isLeaving = true;
    this.input.enabled = false;
    saveStore.save(markStorySeen(saveStore.data, story));

    this.cameras.main.fadeOut(LEAVE_FADE_MS);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (isNewGame) goToShopName(this, { isNewGame: true });
      else goToDaySelect(this);
    });
  }
}
