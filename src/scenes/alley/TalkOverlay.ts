import type Phaser from 'phaser';
import { gameAudio } from '../../audio/gameAudio';
import { asFriend } from '../../core/alley/neighbors';
import type { FriendId } from '../../data/alley/neighbors';
import type { AlleyLine } from '../../data/alley/script';
import { Talk } from '../../ui/Talk';
import { alleyTalkLine } from '../../ui/alleySpeech';
import type { Overlay } from './overlay';

/** 골목에서 나누는 말 한 자리. 다 들으면 onFinish를 부른다 */
export class TalkOverlay implements Overlay {
  private readonly talk: Talk;
  private readonly onFinish: () => void;
  /** 줄마다 한 번만 소리를 낸다 */
  private heardIndex: number;

  constructor(
    scene: Phaser.Scene,
    private readonly lines: readonly AlleyLine[],
    {
      startIndex,
      heartsOf,
      onFinish,
    }: {
      readonly startIndex: number;
      /** 말하는 이웃의 이름 옆에 보여 줄 하트의 수 */
      readonly heartsOf: (friend: FriendId) => number;
      readonly onFinish: () => void;
    },
  ) {
    this.onFinish = onFinish;
    const talkLines = lines.map((line) => {
      const friend = asFriend(line.speaker);
      return { ...alleyTalkLine(line), ...(friend && { hearts: heartsOf(friend) }) };
    });
    this.talk = new Talk(scene, talkLines, { startIndex });
    // 화면을 돌려서 이어 들을 때는 이미 낸 소리를 다시 내지 않는다
    this.heardIndex = startIndex > 0 ? startIndex : -1;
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
  }
}
