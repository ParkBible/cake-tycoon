import type Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { Dialogue } from '../core/dialogue';
import { TALK_SEMITONES, type SfxId } from '../data/sfx';
import { DialogBox, type Speech } from './DialogBox';
import { addPressAnywhere } from './pressAnywhere';
import { screenSizeOf } from './screen';
import { paletteColor } from './theme';

/** 글자 하나가 나오는 데 걸리는 시간 */
export const CHAR_MS = 35;
/** 목소리와 목소리 사이. 글자마다 다 내면 오르골처럼 붙어 버려서 두 글자에 한 번쯤만 낸다 */
const VOICE_GAP_MS = 65;

export interface TalkLine extends Speech {
  /** 글자가 나오는 동안 짧게 되풀이하는 목소리. null이면 조용히 나온다 */
  readonly voice: SfxId | null;
}

export interface TalkOptions {
  /** 대화창 위쪽 끝. 안 주면 화면 아래쪽에 띄운다 */
  readonly boxTop?: number;
  /** 처음 띄울 대사. 0부터 센다. 화면을 돌려서 새로 만들 때 듣던 데서 잇는다 */
  readonly startIndex?: number;
  /** 뒤 화면을 어둡게 가라앉힌다. 이야기 장면이 아니라 다른 화면 위에서 말할 때 쓴다 */
  readonly isBackgroundDimmed?: boolean;
}

const DIM = { color: paletteColor('H'), alpha: 0.28 } as const;

/** 대화창에 대사를 차례로 띄우고, 화면 아무 데나 누르면 다음으로 넘긴다 */
export class Talk {
  private readonly dim: Phaser.GameObjects.Graphics | null;
  private readonly box: DialogBox;
  private readonly dialogue: Dialogue;
  private readonly stopPress: () => void;
  private readonly voice = new TalkVoice();

  constructor(
    scene: Phaser.Scene,
    private readonly lines: readonly TalkLine[],
    { boxTop, startIndex, isBackgroundDimmed = false }: TalkOptions = {},
  ) {
    this.dim = isBackgroundDimmed ? addDim(scene) : null;
    this.box = scene.add.existing(new DialogBox(scene, boxTop));
    this.dialogue = new Dialogue(
      lines.map(({ text }) => this.box.wrap(text)),
      CHAR_MS,
      startIndex,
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
    this.voice.update(deltaMs, line.voice, this.dialogue.visibleText);
    this.box.render({
      ...line,
      text: this.dialogue.visibleText,
      isWaiting: !this.dialogue.isTyping,
    });
  }

  destroy(): void {
    this.dim?.destroy();
    this.box.destroy();
    this.stopPress();
  }
}

function addDim(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const { width, height } = screenSizeOf(scene);
  return scene.add.graphics().fillStyle(DIM.color, DIM.alpha).fillRect(0, 0, width, height);
}

/** 새 글자가 나올 때마다 목소리를 낸다. 한 줄을 한꺼번에 띄워도 한 번만 낸다 */
export class TalkVoice {
  private spokenText = '';
  private sinceLastMs = VOICE_GAP_MS;

  update(deltaMs: number, voice: SfxId | null, visibleText: string): void {
    this.sinceLastMs += deltaMs;
    if (visibleText === this.spokenText) return;
    this.spokenText = visibleText;
    const char = visibleText.at(-1) ?? ' ';
    if (!voice || this.sinceLastMs < VOICE_GAP_MS || char.trim() === '') return;
    this.sinceLastMs = 0;
    const semitones = TALK_SEMITONES[char.charCodeAt(0) % TALK_SEMITONES.length];
    gameAudio.playSfx(voice, { semitones });
  }
}
