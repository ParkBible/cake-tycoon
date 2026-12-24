import type Phaser from 'phaser';
import type { BrewGame, BrewVerdict } from '../../core/alley/brewGame';
import { BREW_WISHES, TEA_SHADE_ENDS } from '../../data/alley/brewing';
import { GAME_HINTS } from '../../data/alley/games';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { addPressAnywhere } from '../../ui/pressAnywhere';
import { centeredRowLeft, rectCenterX, type Rect } from '../../ui/rect';
import { drawPanel, drawRoundFrame, fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, UI_COLORS, paletteColor } from '../../ui/theme';
import type { Overlay } from './overlay';

// 판 위쪽 끝에서부터 잰다
const HINT_Y = 8;
const ORDER_Y = 27;
const CUP_TOP = 46;
/** 방금 건진 차가 어땠는지. 찻잔 오른쪽 */
const VERDICT = { fromCenterX: 100, y: 68 } as const;
/** 크기는 색 견본 그림(art/sprites/tea.ts)과 같다 */
const STRIP = { top: 114, width: 240, height: 16 } as const;
const FRAME = { corner: 2, thickness: 2 } as const;
const NEEDLE = { width: 4, overhang: 4, color: paletteColor('H') } as const;
/** 한 번에 맞춘 잔마다 별이 찬다. 크기는 별 그림과 같다 */
const STARS = { top: 137, width: 14, gap: 6 } as const;

const VERDICTS: Readonly<Record<BrewVerdict, { readonly text: string; readonly color: string }>> = {
  perfect: { text: '딱 좋아요!', color: TEXT_COLORS.accent },
  fine: { text: '마실 만해요', color: TEXT_COLORS.earned },
  weak: { text: '아직 연해요', color: TEXT_COLORS.normal },
  bitter: { text: '앗, 써요!', color: TEXT_COLORS.angry },
};

/** 차를 우리는 놀이. 찻물 빛깔을 보다가 바라는 빛깔이 되면 화면 아무 데나 누른다 */
export class BrewOverlay implements Overlay {
  private readonly parts: readonly Phaser.GameObjects.GameObject[];
  private readonly order: PixelText;
  private readonly cup: Phaser.GameObjects.Image;
  private readonly verdict: PixelText;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private readonly stars: readonly Phaser.GameObjects.Image[];
  private readonly strip: Rect;
  private readonly stopPress: () => void;
  private shownVerdict: BrewVerdict | null = null;

  constructor(
    scene: Phaser.Scene,
    rect: Rect,
    private readonly game: BrewGame,
    onPress: () => void,
  ) {
    const centerX = rectCenterX(rect);
    const addText = (x: number, y: number, text: string): PixelText =>
      addPixelText(scene, { x, y: rect.top + y, text, color: TEXT_COLORS.normal, align: 'center' });
    this.stopPress = addPressAnywhere(scene, onPress);
    const panel = scene.add.graphics();
    drawPanel(panel, rect, 'card');
    const hint = addText(centerX, HINT_Y, GAME_HINTS.brew);
    this.order = addText(centerX, ORDER_Y, '').setColor(TEXT_COLORS.accent);
    this.cup = scene.add
      .image(centerX, rect.top + CUP_TOP, SPRITE_KEYS.teaCup(0))
      .setOrigin(0.5, 0);
    this.verdict = addText(centerX + VERDICT.fromCenterX, VERDICT.y, '');
    this.strip = { ...STRIP, left: centerX - STRIP.width / 2, top: rect.top + STRIP.top };
    const strip = scene.add
      .image(this.strip.left, this.strip.top, SPRITE_KEYS.teaStrip)
      .setOrigin(0);
    this.gauge = scene.add.graphics();
    const starsLeft = centeredRowLeft(centerX, game.cupCount, STARS.width, STARS.gap);
    this.stars = Array.from({ length: game.cupCount }, (_, index) => {
      const x = starsLeft + index * (STARS.width + STARS.gap);
      return scene.add.image(x, rect.top + STARS.top, SPRITE_KEYS.starEmpty).setOrigin(0);
    });
    this.parts = [
      panel,
      hint,
      this.order,
      this.cup,
      this.verdict,
      strip,
      this.gauge,
      ...this.stars,
    ];
  }

  update(): void {
    const { cup, level, shade, servedCups } = this.game;
    if (!cup) return;
    this.order.setText(`${cup.from}: "${cup.order}"`);
    this.cup.setTexture(SPRITE_KEYS.teaCup(shade));
    this.showVerdict();
    this.drawGauge(BREW_WISHES[cup.wish], level);
    this.stars.forEach((star, index) => {
      const isPerfect = servedCups[index] === 'perfect';
      star.setTexture(isPerfect ? SPRITE_KEYS.starFull : SPRITE_KEYS.starEmpty);
    });
  }

  destroy(): void {
    this.stopPress();
    for (const part of this.parts) part.destroy();
  }

  /** 글자색을 바꾸면 글자를 새로 그려서, 달라졌을 때만 바꾼다 */
  private showVerdict(): void {
    const { verdict } = this.game;
    if (verdict === this.shownVerdict) return;
    this.shownVerdict = verdict;
    const { text, color } = verdict ? VERDICTS[verdict] : { text: '', color: TEXT_COLORS.normal };
    this.verdict.setText(text).setColor(color);
  }

  /** 바라는 빛깔에 테두리를 두르고, 지금 얼마나 우러났는지 바늘로 짚는다 */
  private drawGauge(wantedShade: number, level: number): void {
    const { gauge, strip } = this;
    const xAt = (part: number): number => strip.left + Math.round(strip.width * part);
    const left = xAt(TEA_SHADE_ENDS[wantedShade - 1] ?? 0);
    const right = xAt(TEA_SHADE_ENDS[wantedShade] ?? 1);
    gauge.clear();
    const target = { left, top: strip.top, width: right - left, height: strip.height };
    drawRoundFrame(gauge, target, { ...FRAME, color: UI_COLORS.accent });
    fillRect(
      gauge,
      {
        left: xAt(level) - NEEDLE.width / 2,
        top: strip.top - NEEDLE.overhang,
        width: NEEDLE.width,
        height: strip.height + NEEDLE.overhang * 2,
      },
      NEEDLE.color,
    );
  }
}
