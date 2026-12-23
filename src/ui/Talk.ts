import type Phaser from 'phaser';
import { Dialogue } from '../core/dialogue';
import { DialogBox } from './DialogBox';
import { addPressAnywhere } from './pressAnywhere';

/** 글자 하나가 나오는 데 걸리는 시간 */
const CHAR_MS = 35;

export interface TalkLine {
  /** 말하는 사람 이름. null이면 해설 */
  readonly name: string | null;
  /** 말하는 사람 얼굴 그림. 보여 주지 않으면 null */
  readonly face: string | null;
  readonly text: string;
}

/** 대화창에 대사를 차례로 띄우고, 화면 아무 데나 누르면 다음으로 넘긴다 */
export class Talk {
  private readonly box: DialogBox;
  private readonly dialogue: Dialogue;
  private readonly stopPress: () => void;

  /** boxTop은 대화창 위쪽 끝. 안 주면 화면 아래쪽에 띄운다 */
  constructor(
    scene: Phaser.Scene,
    private readonly lines: readonly TalkLine[],
    boxTop?: number,
  ) {
    this.box = scene.add.existing(new DialogBox(scene, boxTop));
    this.dialogue = new Dialogue(
      lines.map(({ text, face }) => this.box.wrap(text, face)),
      CHAR_MS,
    );
    this.stopPress = addPressAnywhere(scene, () => this.dialogue.press());
  }

  /** 지금 몇 번째 대사인지. 0부터 센다 */
  get lineIndex(): number {
    return this.dialogue.lineIndex;
  }

  /** 마지막 대사까지 넘겼는지. 대화창은 destroy를 부를 때까지 마지막 대사를 띄운 채로 남는다 */
  get isFinished(): boolean {
    return this.dialogue.isFinished;
  }

  update(deltaMs: number): void {
    this.dialogue.update(deltaMs);
    const line = this.lines[this.dialogue.lineIndex];
    if (!line) return;
    this.box.render({
      name: line.name,
      face: line.face,
      text: this.dialogue.visibleText,
      isWaiting: !this.dialogue.isTyping,
    });
  }

  destroy(): void {
    this.box.destroy();
    this.stopPress();
  }
}
