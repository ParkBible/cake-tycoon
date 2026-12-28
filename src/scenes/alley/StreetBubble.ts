import Phaser from 'phaser';
import type { StreetSpeech } from '../../core/alley/greetings';
import type { AlleyLine } from '../../data/alley/script';
import { PixelText } from '../../ui/PixelText';
import { CHAR_MS, TalkVoice } from '../../ui/Talk';
import { alleyTalkLine } from '../../ui/alleySpeech';
import type { Point } from '../../ui/arc';
import type { Rect } from '../../ui/rect';
import { screenSizeOf } from '../../ui/screen';
import { drawPanel, fillRect } from '../../ui/shapes';
import { LINE_HEIGHT, centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import { STREET_BUBBLE } from './layout';

/** 말풍선 아래에 달린 꼬리. 위에서부터 한 줄씩의 폭이고, 첫 줄은 말풍선 아래쪽 테두리를 덮는다 */
const TAIL_WIDTHS = [9, 7, 5, 3, 1] as const;
/** 꼬리가 둥근 귀퉁이에 걸치지 않게 말풍선 양 끝에서 떨어뜨리는 거리 */
const TAIL_INSET = 9;

/** 걸어가는 동안 머리 위에 뜨는 말. 골목과 함께 커지지 않아서 글자가 대화창과 같은 크기다 */
export class StreetBubble extends Phaser.GameObjects.Container {
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly tail: Phaser.GameObjects.Graphics;
  private readonly lineText: PixelText;
  private readonly voice = new TalkVoice();
  private line: AlleyLine | null = null;
  private wrappedText = '';
  /** 말풍선 크기. 꼬리는 빼고 잰다 */
  private size = { width: 0, height: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.panel = new Phaser.GameObjects.Graphics(scene);
    this.tail = drawTail(new Phaser.GameObjects.Graphics(scene));
    this.lineText = new PixelText(scene, { x: 0, y: 0, text: '', color: TEXT_COLORS.normal });
    this.add([this.panel, this.tail, this.lineText]);
    this.setVisible(false);
  }

  /** tip은 꼬리 끝이 가리키는 화면 좌표. 말하는 사람이 화면 밖에 있으면 말풍선만 가장자리에 남는다 */
  render(deltaMs: number, { line, shownMs }: StreetSpeech, tip: Point): void {
    if (line !== this.line) this.write(line);
    const visibleText = this.wrappedText.slice(0, Math.floor(shownMs / CHAR_MS) + 1);
    this.voice.update(deltaMs, alleyTalkLine(line).voice, visibleText);
    this.lineText.setText(visibleText);

    const { edgeGap } = STREET_BUBBLE;
    const { width, height } = this.size;
    const screenWidth = screenSizeOf(this.scene).width;
    const left = Phaser.Math.Clamp(
      Math.round(tip.x - width / 2),
      edgeGap,
      screenWidth - edgeGap - width,
    );
    this.setPosition(left, tip.y - TAIL_WIDTHS.length - height).setVisible(true);
    this.tail.setPosition(
      Phaser.Math.Clamp(Math.round(tip.x) - left, TAIL_INSET, width - TAIL_INSET),
      height - 1,
    );
  }

  /** 화면의 그 네모를 조금이라도 가리는지 */
  covers({ left, top, width, height }: Rect): boolean {
    if (!this.visible) return false;
    const isBeside = left + width <= this.x || left >= this.x + this.size.width;
    const isAboveOrBelow = top + height <= this.y || top >= this.y + this.size.height;
    return !isBeside && !isAboveOrBelow;
  }

  /** 줄을 미리 나누고, 말풍선을 다 나왔을 때의 크기로 그린다 */
  private write(line: AlleyLine): void {
    this.line = line;
    const { padding, textWidth } = STREET_BUBBLE;
    // 줄 끝의 빈칸까지 재면 말풍선이 그만큼 넓어진다
    const rows = this.lineText.wrapLines(line.text, textWidth).map((row) => row.trimEnd());
    this.lineText.setText(rows.join('\n'));
    this.wrappedText = rows.join('\n');
    const rect: Rect = {
      left: 0,
      top: 0,
      width: Math.ceil(this.lineText.width) + padding.x * 2,
      height: rows.length * LINE_HEIGHT + padding.y * 2,
    };
    this.size = rect;
    this.panel.clear();
    drawPanel(this.panel, rect, 'card');
    this.lineText.setPosition(padding.x, centeredTextY(rect.top, rect.height, rows.length));
  }
}

/** x는 꼬리의 가운데, y는 첫 줄 */
function drawTail(g: Phaser.GameObjects.Graphics): Phaser.GameObjects.Graphics {
  TAIL_WIDTHS.forEach((width, top) => {
    const row: Rect = { left: -Math.floor(width / 2), top, width, height: 1 };
    fillRect(g, row, paletteColor('p'));
    if (width > 2) {
      fillRect(g, { ...row, left: row.left + 1, width: width - 2 }, paletteColor('C'));
    }
  });
  return g;
}
