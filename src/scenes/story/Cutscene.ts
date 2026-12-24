import Phaser from 'phaser';
import { gameAudio } from '../../audio/gameAudio';
import type { WindowSeat } from '../../core/alley/eveningShop';
import { fillShopName, signName } from '../../core/shopName';
import { NARRATOR_SFX, TALK_SFX, type SfxId } from '../../data/sfx';
import { SPEAKER_NAMES, type StoryCut, type StoryLine } from '../../data/story';
import { Talk } from '../../ui/Talk';
import { TextButton } from '../../ui/TextButton';
import { screenSizeOf } from '../../ui/screen';
import { standingOf } from '../../ui/standings';
import { ColorDrain } from './ColorDrain';
import { StoryStage } from './StoryStage';

/** 오른쪽 위 구석 */
const SKIP = { marginRight: 12, top: 12, width: 80, height: 24 } as const;
const SKIP_HIT_PADDING = { horizontal: 12, vertical: 10 } as const;
const LEAVE_FADE_MS = 300;

/** 대사 한 줄과 그때의 장면 */
interface Page {
  readonly cut: StoryCut;
  readonly line: StoryLine;
}

export interface CutsceneOptions {
  readonly cuts: readonly StoryCut[];
  /** 지은 이름. 아직 안 지었으면 null */
  readonly shopName: string | null;
  /** 지금까지 산 꾸미기 단계 */
  readonly decorLevel: number;
  /** 2판의 창가 자리 (StoryStage) */
  readonly windowSeat?: WindowSeat;
  /** 화면을 돌리기 전에 보던 대사. 0부터 센다. 처음부터 보면 null */
  readonly resumeIndex: number | null;
  /** 다음 화면이 같은 곡을 쓰면 끄지 않고 이어지게 둔다 */
  readonly keepsMusic?: boolean;
  /** 다 보거나 건너뛴 순간. 아직 화면이 어두워지기 전이다 */
  readonly onEnd?: () => void;
  /** 어두워지고 나서 다음 화면으로 옮긴다 */
  readonly onLeave: () => void;
}

/** 이야기 장면을 대사 한 줄씩 보여 준다. 여는 화면이 무엇이든 보는 법은 같다 */
export class Cutscene {
  private readonly pages: readonly Page[];
  private readonly talk: Talk;
  private readonly stage: StoryStage;
  private readonly colorDrain: ColorDrain;
  /** 지금 보여 주는 대사와 장면. 바뀔 때만 다시 놓고 소리를 낸다 */
  private shownPage: Page | null = null;
  private isLeaving = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly options: CutsceneOptions,
  ) {
    const { cuts, shopName, decorLevel, windowSeat, resumeIndex } = options;
    this.pages = cuts.flatMap((cut) => cut.lines.map((line) => ({ cut, line })));
    this.stage = scene.add.existing(
      new StoryStage(scene, { decorLevel, windowSeat, shopName: signName(shopName) }),
    );
    this.talk = new Talk(
      scene,
      this.pages.map(({ cut, line }) => ({
        name: line.speaker && SPEAKER_NAMES[line.speaker],
        standing: standingOf(line, cut.backdrop),
        text: fillShopName(line.text, shopName),
        voice: voiceOf(line),
      })),
      { startIndex: resumeIndex ?? 0 },
    );
    this.colorDrain = new ColorDrain(scene);
    const startPage = this.pages[resumeIndex ?? 0];
    if (startPage) this.showPage(startPage, resumeIndex !== null);

    scene.add.existing(
      new TextButton(scene, {
        rect: { ...SKIP, left: screenSizeOf(scene).width - SKIP.marginRight - SKIP.width },
        label: '건너뛰기',
        onPress: () => this.leave(),
        hitPadding: SKIP_HIT_PADDING,
      }),
    );
  }

  /** 화면을 돌려서 새로 만들 때 이어 볼 대사. 대사 수와 같으면 다 본 것이다 */
  get resumeIndex(): number {
    return this.isLeaving ? this.pages.length : this.talk.lineIndex;
  }

  update(deltaMs: number): void {
    if (this.isLeaving) return;
    this.talk.update(deltaMs);
    const page = this.pages[this.talk.lineIndex];
    if (!page) this.leave();
    else if (page !== this.shownPage) this.showPage(page, false);
  }

  /** 돌려서 이어 볼 때는 이미 낸 소리를 다시 내지 않고, 천천히 빠지던 색은 다 빠진 데서 잇는다 */
  private showPage(page: Page, isResumed: boolean): void {
    const { cut, line } = page;
    if (cut !== this.shownPage?.cut) {
      this.colorDrain.show(isResumed && cut.drain ? 'instant' : cut.drain);
      if (cut.music) gameAudio.playMusic(cut.music);
      else gameAudio.stopMusic();
    }
    this.stage.show(cut, line.speaker);
    if (line.sound && !isResumed) gameAudio.playSfx(line.sound);
    this.shownPage = page;
  }

  /** 대사를 빠르게 넘기던 손이 다음 화면의 버튼까지 누르지 않게, 입력을 막고 잠깐 어두워진 뒤에 옮긴다 */
  private leave(): void {
    if (this.isLeaving) return;
    this.isLeaving = true;
    const { keepsMusic, onEnd, onLeave } = this.options;
    this.scene.input.enabled = false;
    onEnd?.();
    if (!keepsMusic) gameAudio.stopMusic(LEAVE_FADE_MS / 1000);
    const { main } = this.scene.cameras;
    main.fadeOut(LEAVE_FADE_MS);
    main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, onLeave);
  }
}

/** 장면들에 대사가 모두 몇 줄인지 */
export function lineCountOf(cuts: readonly StoryCut[]): number {
  return cuts.reduce((sum, { lines }) => sum + lines.length, 0);
}

/** 글자가 나오는 동안 내는 소리. 따로 소리가 나는 줄은 그 소리만 또렷이 들리게 비운다 */
function voiceOf({ speaker, sound }: StoryLine): SfxId | null {
  if (sound) return null;
  return speaker === null ? NARRATOR_SFX : TALK_SFX[speaker];
}
