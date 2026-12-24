import type Phaser from 'phaser';
import { gameAudio } from '../../audio/gameAudio';
import type { AlleyLine } from '../../data/alley/script';
import { Talk } from '../../ui/Talk';
import { TextButton } from '../../ui/TextButton';
import { alleyTalkLine } from '../../ui/alleySpeech';
import { cornerButtonRect } from '../../ui/cornerButton';
import { screenSizeOf } from '../../ui/screen';
import type { Overlay } from './overlay';

/** 소리 버튼 왼쪽 */
const SKIP = { width: 72, height: 24, gap: 8 } as const;
const SKIP_HIT_PADDING = { horizontal: 4, vertical: 6 } as const;

/** 골목에서 나누는 말 한 자리. 다 듣거나 건너뛰면 onFinish를 부른다 */
export class TalkOverlay implements Overlay {
  private readonly talk: Talk;
  private readonly skip: TextButton;
  /** 줄마다 한 번만 소리를 낸다 */
  private heardIndex: number;

  constructor(
    scene: Phaser.Scene,
    private readonly lines: readonly AlleyLine[],
    startIndex: number,
    private readonly onFinish: () => void,
  ) {
    this.talk = new Talk(scene, lines.map(alleyTalkLine), { startIndex });
    // 화면을 돌려서 이어 들을 때는 이미 낸 소리를 다시 내지 않는다
    this.heardIndex = startIndex > 0 ? startIndex : -1;
    const corner = cornerButtonRect(screenSizeOf(scene).width);
    this.skip = scene.add.existing(
      new TextButton(scene, {
        rect: {
          left: corner.left - SKIP.gap - SKIP.width,
          top: corner.top,
          width: SKIP.width,
          height: SKIP.height,
        },
        label: '건너뛰기',
        onPress: onFinish,
        hitPadding: SKIP_HIT_PADDING,
      }),
    );
  }

  get lineIndex(): number {
    return this.talk.lineIndex;
  }

  update(deltaMs: number): void {
    this.talk.update(deltaMs);
    if (this.talk.isFinished) {
      this.onFinish();
      return;
    }
    const { lineIndex } = this.talk;
    if (lineIndex === this.heardIndex) return;
    this.heardIndex = lineIndex;
    const sound = this.lines[lineIndex]?.sound;
    if (sound) gameAudio.playSfx(sound);
  }

  destroy(): void {
    this.talk.destroy();
    this.skip.destroy();
  }
}
