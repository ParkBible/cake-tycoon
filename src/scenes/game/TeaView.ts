import Phaser from 'phaser';
import { glassStep, isFilledEnough, type Glass, type TeaService } from '../../core/tea';
import { TEA_NAME } from '../../data/tea';
import { PixelText } from '../../ui/PixelText';
import type { Rect } from '../../ui/rect';
import { drawPanel, drawRoundFrame, fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import { teaGlassPlace, type KitchenLayout } from './layout';

// 잔 바닥 가운데에서부터 잰다. 통의 주둥이가 잔 위로 오게 놓는다
const FLASK = { fromCenterX: -34 } as const;
/** 주둥이 끝에서 잔으로 떨어지는 물줄기 */
const STREAM = { fromCenterX: -3, width: 3, fromBottom: 29, minHeight: 4 } as const;
/** 잔 그림(art/sprites/tea.ts) 속에서 냉차가 담기는 바닥과 가득 찬 높이 */
const GLASS_FLOOR = 3;
const GLASS_FULL = 24;
/** 얼마나 찼는지 보여 주는 막대. 노란 칸까지 차면 내줄 수 있다 */
const GAUGE = { fromCenterX: 15, width: 7, height: 38, bottom: 1 } as const;
const GAUGE_COLORS = {
  empty: paletteColor('I'),
  ready: paletteColor('V'),
  filled: paletteColor('v'),
  frame: paletteColor('p'),
} as const;
const TEXTS = { fromCenterX: 26, nameFromBottom: 37, statusFromBottom: 18 } as const;

type StatusLook = { readonly text: string; readonly color: string };
/** 다음에 무엇을 하면 되는지. 따르는 중에는 멈출 때가 됐는지로 나눈다 */
const STATUS_LOOKS: Readonly<Record<Glass['status'] | 'enough', StatusLook>> = {
  empty: { text: '따르기', color: TEXT_COLORS.normal },
  pouring: { text: '쪼르르', color: TEXT_COLORS.normal },
  enough: { text: '멈춰!', color: TEXT_COLORS.accent },
  short: { text: '더!', color: TEXT_COLORS.normal },
  ready: { text: '완성!', color: TEXT_COLORS.earned },
  spilled: { text: '치우기', color: TEXT_COLORS.angry },
};

/** 냉차 자리. 통과 잔, 얼마나 찼는지 보여 주는 막대. 냉차를 파는 날에만 있다 */
export class TeaView extends Phaser.GameObjects.Container {
  private readonly glassImage: Phaser.GameObjects.Image;
  /** 물줄기와 막대. 잔이 차오를 때마다 다시 그린다 */
  private readonly level: Phaser.GameObjects.Graphics;
  private readonly status: PixelText;
  private readonly centerX: number;
  private readonly bottom: number;
  private shown: Glass | null = null;
  private shownLook: StatusLook | null = null;

  constructor(
    scene: Phaser.Scene,
    layout: KitchenLayout,
    private readonly tea: TeaService,
  ) {
    super(scene, 0, 0);
    const { centerX, bottom } = teaGlassPlace(layout);
    this.centerX = centerX;
    this.bottom = bottom;
    const card = new Phaser.GameObjects.Graphics(scene);
    drawPanel(card, layout.teaCard, 'button');
    const flask = new Phaser.GameObjects.Image(
      scene,
      centerX + FLASK.fromCenterX,
      bottom,
      SPRITE_KEYS.teaFlask,
    ).setOrigin(0, 1);
    this.glassImage = new Phaser.GameObjects.Image(scene, centerX, bottom, '').setOrigin(0.5, 1);
    this.level = new Phaser.GameObjects.Graphics(scene);
    const addText = (fromBottom: number, text: string): PixelText =>
      new PixelText(scene, {
        x: centerX + TEXTS.fromCenterX,
        y: bottom - fromBottom,
        text,
        color: TEXT_COLORS.normal,
      });
    this.status = addText(TEXTS.statusFromBottom, '');
    const name = addText(TEXTS.nameFromBottom, TEA_NAME);
    this.add([card, flask, this.glassImage, this.level, name, this.status]);
  }

  show(glass: Glass): void {
    if (glass === this.shown) return;
    this.shown = glass;
    const step = glass.status === 'spilled' ? glass.status : glassStep(glass);
    this.glassImage.setTexture(SPRITE_KEYS.teaGlass(step));
    this.showStatus(glass);
    this.level.clear();
    this.drawGauge('level' in glass ? glass.level : 0);
    if (glass.status === 'pouring') this.drawStream(glass.level);
  }

  /** 글자색을 바꾸면 글자를 새로 그려서, 달라졌을 때만 바꾼다 */
  private showStatus(glass: Glass): void {
    const isEnough = glass.status === 'pouring' && isFilledEnough(glass.level, this.tea);
    const look = STATUS_LOOKS[isEnough ? 'enough' : glass.status];
    if (look === this.shownLook) return;
    this.shownLook = look;
    this.status.setText(look.text).setColor(look.color);
  }

  private drawGauge(filledPart: number): void {
    const { width, height, fromCenterX, bottom } = GAUGE;
    const left = this.centerX + fromCenterX;
    const floor = this.bottom - bottom;
    /** 아래에서부터 part만큼 찬 네모 */
    const upTo = (part: number): Rect => {
      const filledPx = Math.round(height * part);
      return { left, top: floor - filledPx, width, height: filledPx };
    };
    fillRect(this.level, upTo(1), GAUGE_COLORS.ready);
    fillRect(this.level, upTo(this.tea.readyLevel), GAUGE_COLORS.empty);
    fillRect(this.level, upTo(filledPart), GAUGE_COLORS.filled);
    drawRoundFrame(this.level, upTo(1), { corner: 1, thickness: 1, color: GAUGE_COLORS.frame });
  }

  private drawStream(level: number): void {
    const { fromCenterX, width, fromBottom, minHeight } = STREAM;
    const surface = GLASS_FLOOR + Math.round((GLASS_FULL - GLASS_FLOOR) * level);
    fillRect(
      this.level,
      {
        left: this.centerX + fromCenterX,
        top: this.bottom - fromBottom,
        width,
        height: Math.max(minHeight, fromBottom - surface),
      },
      GAUGE_COLORS.ready,
    );
  }
}
