import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { Dialogue } from '../core/dialogue';
import { fillShopName } from '../core/shopName';
import { markStorySeen } from '../core/story';
import {
  SPEAKER_NAMES,
  STORIES,
  STORY_CHAR_MS,
  type StoryCut,
  type StoryLine,
} from '../data/story';
import { saveStore } from '../storage/saveStore';
import { DialogBox } from '../ui/DialogBox';
import { TextButton } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import type { Rect } from '../ui/rect';
import { goToDaySelect, goToShopName, goToTitle, readStory, type StoryRequest } from './navigation';
import { drawStage } from './story/placeholderStage';

const SCREEN: Rect = { left: 0, top: 0, width: GAME_WIDTH, height: GAME_HEIGHT };
const SKIP: Rect = { left: GAME_WIDTH - 92, top: 12, width: 80, height: 24 };
const SKIP_HIT_PADDING = { horizontal: 12, vertical: 10 } as const;
const LEAVE_FADE_MS = 300;

/** 대사 한 줄과 그때의 장면 */
interface Page extends StoryLine {
  readonly cut: StoryCut;
}

interface Show {
  readonly pages: readonly Page[];
  readonly dialogue: Dialogue;
  readonly box: DialogBox;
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
    const box = this.add.existing(new DialogBox(this));
    const pages = STORIES[this.request.story].cuts.flatMap((cut) =>
      cut.lines.map((line) => ({ ...line, cut })),
    );
    const dialogue = new Dialogue(
      pages.map(({ text }) => box.wrap(fillShopName(text, saveStore.data.shopName))),
      STORY_CHAR_MS,
    );
    this.show = { pages, dialogue, box, stage };

    addHitZone(this, SCREEN, () => dialogue.press());
    this.add.existing(
      new TextButton(this, {
        rect: SKIP,
        label: '건너뛰기',
        onPress: () => this.leave(),
        hitPadding: SKIP_HIT_PADDING,
      }),
    );
    // 앞 화면에서 누른 엔터를 떼지 않고 있어도 대사가 저절로 넘어가지 않게, 꾹 눌러 반복되는 입력은 버린다
    const pressByKey = (event: KeyboardEvent) => {
      if (!event.repeat) dialogue.press();
    };
    this.input.keyboard?.on('keydown-SPACE', pressByKey);
    this.input.keyboard?.on('keydown-ENTER', pressByKey);
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.show || this.isLeaving) return;
    const { pages, dialogue, box, stage } = this.show;
    dialogue.update(deltaMs);

    const page = pages[dialogue.lineIndex];
    if (!page) {
      this.leave();
      return;
    }
    if (page.cut !== this.drawnCut) {
      drawStage(stage, page.cut);
      this.drawnCut = page.cut;
    }
    box.render({
      name: page.speaker && SPEAKER_NAMES[page.speaker],
      text: dialogue.visibleText,
      isWaiting: !dialogue.isTyping,
    });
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
