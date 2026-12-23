import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { fillShopName } from '../core/shopName';
import { markStorySeen } from '../core/story';
import { NARRATOR_SFX, TALK_SFX, type SfxId } from '../data/sfx';
import { SPEAKER_NAMES, STORIES, type StoryCut, type StoryLine } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { TextButton } from '../ui/TextButton';
import { screenSizeOf } from '../ui/screen';
import { standingOf } from '../ui/standings';
import {
  goToDaySelect,
  goToShopName,
  goToTitle,
  readStory,
  type ResumableScene,
  type StoryRequest,
} from './navigation';
import { ColorDrain } from './story/ColorDrain';
import { StoryStage } from './story/StoryStage';

/** 오른쪽 위 구석 */
const SKIP = { marginRight: 12, top: 12, width: 80, height: 24 } as const;
const SKIP_HIT_PADDING = { horizontal: 12, vertical: 10 } as const;
const LEAVE_FADE_MS = 300;

/** 대사 한 줄과 그때의 장면 */
interface Page {
  readonly cut: StoryCut;
  readonly line: StoryLine;
}

interface Show {
  readonly talk: Talk;
  readonly pages: readonly Page[];
  readonly stage: StoryStage;
  readonly colorDrain: ColorDrain;
}

export class StoryScene extends Phaser.Scene implements ResumableScene {
  private request: StoryRequest | null = null;
  private show: Show | null = null;
  /** 지금 보여 주는 대사와 장면. 바뀔 때만 다시 놓고 소리를 낸다 */
  private shownPage: Page | null = null;
  private isLeaving = false;

  constructor() {
    super('Story');
  }

  init(data: unknown): void {
    this.request = readStory(data);
    this.show = null;
    this.shownPage = null;
    this.isLeaving = false;
  }

  create(): void {
    // 무슨 이야기인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.request) {
      goToTitle(this);
      return;
    }
    const { story, resumeIndex } = this.request;
    const startIndex = resumeIndex ?? 0;
    const pages: readonly Page[] = STORIES[story].cuts.flatMap((cut) =>
      cut.lines.map((line) => ({ cut, line })),
    );
    const startPage = pages[startIndex];
    // 다 보고 나가려는 참에 화면을 돌렸다
    if (!startPage) {
      this.markSeen(this.request);
      this.goNext();
      return;
    }
    const stage = this.add.existing(new StoryStage(this, saveStore.data.upgrades.decor));
    const talk = new Talk(
      this,
      pages.map(({ cut, line }) => ({
        name: line.speaker && SPEAKER_NAMES[line.speaker],
        standing: standingOf(line, cut.backdrop),
        text: fillShopName(line.text, saveStore.data.shopName),
        voice: voiceOf(line),
      })),
      { startIndex },
    );
    this.show = { talk, pages, stage, colorDrain: new ColorDrain(this) };
    this.showPage(this.show, startPage, resumeIndex !== null);

    this.add.existing(
      new TextButton(this, {
        rect: { ...SKIP, left: screenSizeOf(this).width - SKIP.marginRight - SKIP.width },
        label: '건너뛰기',
        onPress: () => this.leave(),
        hitPadding: SKIP_HIT_PADDING,
      }),
    );
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.show || this.isLeaving) return;
    const { talk, pages } = this.show;
    talk.update(deltaMs);

    const page = pages[talk.lineIndex];
    if (!page) {
      this.leave();
      return;
    }
    if (page !== this.shownPage) this.showPage(this.show, page, false);
  }

  /** 화면을 돌려도 보던 대사부터 이어진다 */
  resumeData(): object {
    if (!this.request || !this.show) return this.request ?? {};
    const { talk, pages } = this.show;
    const request: StoryRequest = {
      ...this.request,
      resumeIndex: this.isLeaving ? pages.length : talk.lineIndex,
    };
    return request;
  }

  /** 돌려서 이어 볼 때는 이미 낸 소리를 다시 내지 않고, 천천히 빠지던 색은 다 빠진 데서 잇는다 */
  private showPage({ stage, colorDrain }: Show, page: Page, isResumed: boolean): void {
    const { cut, line } = page;
    if (cut !== this.shownPage?.cut) {
      colorDrain.show(isResumed && cut.drain ? 'instant' : cut.drain);
      if (cut.music) gameAudio.playMusic(cut.music);
      else gameAudio.stopMusic();
    }
    stage.show(cut, line.speaker);
    if (line.sound && !isResumed) gameAudio.playSfx(line.sound);
    this.shownPage = page;
  }

  /** 대사를 빠르게 넘기던 손이 다음 화면의 버튼까지 누르지 않게, 입력을 막고 잠깐 어두워진 뒤에 옮긴다 */
  private leave(): void {
    if (!this.request || this.isLeaving) return;
    this.isLeaving = true;
    this.input.enabled = false;
    this.markSeen(this.request);

    // 가게 이름 짓기는 인트로와 같은 곡을 쓰니, 끄지 않고 이어지게 둔다
    if (!this.request.isNewGame) gameAudio.stopMusic(LEAVE_FADE_MS / 1000);
    this.cameras.main.fadeOut(LEAVE_FADE_MS);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.goNext());
  }

  private markSeen({ story }: StoryRequest): void {
    saveStore.save(markStorySeen(saveStore.data, story));
  }

  private goNext(): void {
    if (this.request?.isNewGame) goToShopName(this, { isNewGame: true });
    else goToDaySelect(this);
  }
}

/** 글자가 나오는 동안 내는 소리. 따로 소리가 나는 줄은 그 소리만 또렷이 들리게 비운다 */
function voiceOf({ speaker, sound }: StoryLine): SfxId | null {
  if (sound) return null;
  return speaker === null ? NARRATOR_SFX : TALK_SFX[speaker];
}
