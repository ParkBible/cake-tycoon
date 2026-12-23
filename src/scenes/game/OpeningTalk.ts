import type Phaser from 'phaser';
import { Dialogue } from '../../core/dialogue';
import { SPEAKER_NAMES, STORY_CHAR_MS } from '../../data/story';
import { DialogBox } from '../../ui/DialogBox';
import { addPressAnywhere } from '../../ui/pressAnywhere';
import { OPENING_TALK_TOP } from './layout';

/** 문을 열기 전에 새미가 하는 말. 다 듣고 나면 대화창을 치운다 */
export class OpeningTalk {
  private readonly dialogue: Dialogue;
  private readonly box: DialogBox;
  private readonly stopPress: () => void;

  constructor(scene: Phaser.Scene, lines: readonly string[]) {
    this.box = scene.add.existing(new DialogBox(scene, OPENING_TALK_TOP));
    this.dialogue = new Dialogue(
      lines.map((line) => this.box.wrap(line)),
      STORY_CHAR_MS,
    );
    this.stopPress = addPressAnywhere(scene, () => this.dialogue.press());
  }

  /** 아직 말하는 중이면 true. 다 끝나면 대화창을 치우고 false를 돌려주니, 그 뒤로는 부르지 않는다 */
  update(deltaMs: number): boolean {
    this.dialogue.update(deltaMs);
    if (this.dialogue.isFinished) {
      this.box.destroy();
      this.stopPress();
      return false;
    }
    this.box.render({
      name: SPEAKER_NAMES.saemi,
      text: this.dialogue.visibleText,
      isWaiting: !this.dialogue.isTyping,
    });
    return true;
  }
}
