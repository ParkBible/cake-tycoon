import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH } from '../config';
import { fillShopName } from '../core/shopName';
import { markStorySeen } from '../core/story';
import { NARRATOR_SFX, TALK_SFX, type SfxId } from '../data/sfx';
import { SPEAKER_NAMES, STORIES, type StoryCut, type StoryLine } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { TextButton } from '../ui/TextButton';
import { faceOf } from '../ui/faces';
import type { Rect } from '../ui/rect';
import { goToDaySelect, goToShopName, goToTitle, readStory, type StoryRequest } from './navigation';
import { ColorDrain } from './story/ColorDrain';
import { StoryStage } from './story/StoryStage';

const SKIP: Rect = { left: GAME_WIDTH - 92, top: 12, width: 80, height: 24 };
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

export class StoryScene extends Phaser.Scene {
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
        voice: voiceOf(line),
      })),
    );
    this.show = { talk, pages, stage, colorDrain: new ColorDrain(this) };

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
    const { talk, pages } = this.show;
    talk.update(deltaMs);

    const page = pages[talk.lineIndex];
    if (!page) {
      this.leave();
      return;
    }
    if (page === this.shownPage) return;
    if (page.cut !== this.shownPage?.cut) showCut(this.show, page.cut);
    if (page.line.sound) gameAudio.playSfx(page.line.sound);
    this.shownPage = page;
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

function showCut({ stage, colorDrain }: Show, cut: StoryCut): void {
  stage.show(cut);
  if (cut.backdrop === 'rainy-night') colorDrain.start();
  else colorDrain.stop();
  if (cut.music) gameAudio.playMusic(cut.music);
  else gameAudio.stopMusic();
}

/** 글자가 나오는 동안 내는 소리. 따로 소리가 나는 줄은 그 소리만 또렷이 들리게 비운다 */
function voiceOf({ speaker, sound }: StoryLine): SfxId | null {
  if (sound) return null;
  return speaker === null ? NARRATOR_SFX : TALK_SFX[speaker];
}
