import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH } from '../config';
import { fillShopName } from '../core/shopName';
import { markStorySeen } from '../core/story';
import { NARRATOR_SFX, TALK_SFX } from '../data/sfx';
import { SPEAKER_NAMES, STORIES, type StoryCut } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { TextButton } from '../ui/TextButton';
import { faceOf } from '../ui/faces';
import type { Rect } from '../ui/rect';
import { goToDaySelect, goToShopName, goToTitle, readStory, type StoryRequest } from './navigation';
import { addColorDrain } from './story/colorDrain';
import { StoryStage } from './story/StoryStage';

const SKIP: Rect = { left: GAME_WIDTH - 92, top: 12, width: 80, height: 24 };
const SKIP_HIT_PADDING = { horizontal: 12, vertical: 10 } as const;
const LEAVE_FADE_MS = 300;

interface Show {
  readonly talk: Talk;
  /** 대사마다 그때의 장면 */
  readonly cuts: readonly StoryCut[];
  readonly stage: StoryStage;
  readonly colorDrain: Phaser.Filters.ColorMatrix;
}

export class StoryScene extends Phaser.Scene {
  private request: StoryRequest | null = null;
  private show: Show | null = null;
  /** 지금 보여 주는 장면. 장면이 바뀔 때만 다시 놓는다 */
  private shownCut: StoryCut | null = null;
  private isLeaving = false;

  constructor() {
    super('Story');
  }

  init(data: unknown): void {
    this.request = readStory(data);
    this.show = null;
    this.shownCut = null;
    this.isLeaving = false;
  }

  create(): void {
    // 무슨 이야기인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.request) {
      goToTitle(this);
      return;
    }
    const stage = this.add.existing(new StoryStage(this, saveStore.data.upgrades.decor));
    const pages = STORIES[this.request.story].cuts.flatMap((cut) =>
      cut.lines.map((line) => ({ cut, line })),
    );
    const talk = new Talk(
      this,
      pages.map(({ cut, line }) => ({
        name: line.speaker && SPEAKER_NAMES[line.speaker],
        face: faceOf(line, cut.backdrop),
        text: fillShopName(line.text, saveStore.data.shopName),
        voice: line.speaker === null ? NARRATOR_SFX : TALK_SFX[line.speaker],
      })),
    );
    this.show = {
      talk,
      cuts: pages.map(({ cut }) => cut),
      stage,
      colorDrain: addColorDrain(this.cameras.main),
    };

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
    const { talk, cuts, stage, colorDrain } = this.show;
    talk.update(deltaMs);

    const cut = cuts[talk.lineIndex];
    if (!cut) {
      this.leave();
      return;
    }
    if (cut !== this.shownCut) {
      stage.show(cut);
      colorDrain.setActive(cut.backdrop === 'rainy-night');
      if (cut.music) gameAudio.playMusic(cut.music);
      else gameAudio.stopMusic();
      this.shownCut = cut;
    }
  }

  /** 대사를 빠르게 넘기던 손이 다음 화면의 버튼까지 누르지 않게, 입력을 막고 잠깐 어두워진 뒤에 옮긴다 */
  private leave(): void {
    if (!this.request || this.isLeaving) return;
    const { story, isNewGame } = this.request;
    this.isLeaving = true;
    this.input.enabled = false;
    saveStore.save(markStorySeen(saveStore.data, story));

    // 가게 이름 짓기는 인트로와 같은 곡을 쓰니, 끄지 않고 이어지게 둔다
    if (!isNewGame) gameAudio.stopMusic(LEAVE_FADE_MS / 1000);
    this.cameras.main.fadeOut(LEAVE_FADE_MS);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (isNewGame) goToShopName(this, { isNewGame: true });
      else goToDaySelect(this);
    });
  }
}
