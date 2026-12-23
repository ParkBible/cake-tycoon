import Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import type { Day, DayEvent } from '../../core/day';
import type { TutorialTarget } from '../../core/tutorial';
import {
  CREAM_NAMES,
  SHEET_NAMES,
  TOPPING_NAMES,
  type CreamId,
  type SheetId,
  type ToppingId,
} from '../../data/recipes';
import { addPixelText, type PixelText, type PixelTextOptions } from '../../ui/PixelText';
import { TextButton, type TextButtonOptions } from '../../ui/TextButton';
import { isBlinkOn } from '../../ui/blink';
import { addHitZone } from '../../ui/hitZone';
import { rectCenterX, type Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { centeredTextY } from '../../ui/textLayout';
import { DISABLED_ALPHA, TEXT_COLORS, UI_COLORS } from '../../ui/theme';
import { OvenView } from './OvenView';
import { PlateView } from './PlateView';
import { SeatView } from './SeatView';
import {
  BUTTON_HIT_PADDING,
  CREAM_COLUMN_X,
  FLOATING_TEXT,
  HUD_MARGIN_X,
  HUD_SECOND_LINE_Y,
  HUD_Y,
  QUIT,
  RESTART,
  RUSH_TEXT_BOTTOM,
  SHEET_COLUMN_X,
  SHOP_SIGN,
  SIDE_BUTTON_HIT_PADDING,
  STATION_LABEL_Y,
  TOPPING_COLUMN_X,
  TRASH,
  TRASH_HIT,
  TRASH_LABEL_Y,
  ovenHitRect,
  ovenRect,
  plateHitRect,
  seatCenterX,
  seatHitRect,
  seatMarkRect,
  stationButtonRect,
} from './layout';
import { drawBackdrop } from './placeholderArt';

const FLOATING_TEXT_MS = 700;
/** 케이크를 만들다가도 눈에 들어오게 다른 글자보다 크고 오래 띄운다 */
const RUSH_TEXT = { scale: 3, durationMs: 1800 } as const;
/** 타기 직전 오븐이 켜졌다 꺼지는 간격 */
const BURN_WARNING_BLINK_MS = 250;

type Station =
  | { readonly kind: 'sheet'; readonly id: SheetId }
  | { readonly kind: 'cream'; readonly id: CreamId }
  | { readonly kind: 'topping'; readonly id: ToppingId };

interface StationButton {
  readonly station: Station;
  readonly rect: Rect;
  readonly view: TextButton;
}

export interface KitchenViewOptions {
  /** 위쪽 남은 시간 앞에 붙는 이름 (3일차) */
  readonly title: string;
  readonly shopName: string;
  readonly onRestart: () => void;
  readonly onQuit: () => void;
}

/**
 * 하루 장사 화면. Day의 상태를 그리고, 누른 곳을 Day의 동작으로 바꿔 전달한다.
 * 어느 접시를 골랐는지(selectedPlate)만 화면이 직접 가진다.
 * 손님·접시·오븐을 어떻게 그리는지는 각 View에, 어디에 놓는지는 layout.ts에 있다.
 */
export class KitchenView {
  private readonly seats: readonly SeatView[];
  private readonly plates: readonly PlateView[];
  private readonly ovens: readonly OvenView[];
  private readonly trash: Phaser.GameObjects.Image;
  private readonly moneyText: PixelText;
  private readonly comboText: PixelText;
  private readonly timerText: PixelText;
  private readonly statsText: PixelText;
  private readonly buttons: readonly StationButton[];
  /** 손님 자리마다 지금 떠 있는 글자 */
  private readonly seatFloats = new Map<number, PixelText>();
  private selectedPlateIndex: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly day: Day,
    private readonly options: KitchenViewOptions,
  ) {
    scene.cameras.main.setBackgroundColor(UI_COLORS.background);
    drawBackdrop(scene.add.graphics());
    this.addShopSign(options.shopName);

    const { seatCount, patienceHearts, menu } = day.config;
    this.seats = day.seats.map((_, seat) =>
      scene.add.existing(new SeatView(scene, seatCenterX(seat, seatCount), patienceHearts)),
    );
    this.plates = day.plates.map((_, index) => scene.add.existing(new PlateView(scene, index)));
    this.ovens = day.ovens.map((_, index) =>
      scene.add.existing(new OvenView(scene, ovenRect(index))),
    );
    this.trash = scene.add.image(TRASH.left, TRASH.top, SPRITE_KEYS.trash).setOrigin(0);

    this.moneyText = this.addText(HUD_MARGIN_X, HUD_Y, '', TEXT_COLORS.accent);
    this.comboText = this.addText(HUD_MARGIN_X, HUD_SECOND_LINE_Y, '', TEXT_COLORS.earned);
    this.timerText = this.addText(GAME_WIDTH / 2, HUD_Y, '', TEXT_COLORS.normal, 'center');
    const statsRight = GAME_WIDTH - HUD_MARGIN_X;
    this.statsText = this.addText(statsRight, HUD_Y, '', TEXT_COLORS.normal, 'right');

    this.addText(ovenRect(0).left, STATION_LABEL_Y, '오븐', TEXT_COLORS.normal);
    this.addText(SHEET_COLUMN_X, STATION_LABEL_Y, '시트', TEXT_COLORS.normal);
    this.addText(CREAM_COLUMN_X, STATION_LABEL_Y, '크림', TEXT_COLORS.normal);
    // 1~2일차는 토핑이 없다
    if (menu.toppings.length > 0) {
      this.addText(TOPPING_COLUMN_X, STATION_LABEL_Y, '토핑', TEXT_COLORS.normal);
    }

    this.addText(rectCenterX(TRASH), TRASH_LABEL_Y, '버리기', TEXT_COLORS.normal, 'center');

    this.addSideButton(QUIT, '그만\n하기', options.onQuit);
    this.addSideButton(RESTART, '다시\n시작', options.onRestart);

    this.buttons = [
      ...menu.sheets.map((id, row) => {
        const look = { label: SHEET_NAMES[id], icon: SPRITE_KEYS.sheetIcon(id) };
        return this.addButton({ kind: 'sheet', id }, SHEET_COLUMN_X, row, look);
      }),
      ...menu.creams.map((id, row) => {
        const look = { label: CREAM_NAMES[id], icon: SPRITE_KEYS.creamIcon(id) };
        return this.addButton({ kind: 'cream', id }, CREAM_COLUMN_X, row, look);
      }),
      ...menu.toppings.map((id, row) => {
        const look = { label: TOPPING_NAMES[id], icon: SPRITE_KEYS.toppingIcon(id) };
        return this.addButton({ kind: 'topping', id }, TOPPING_COLUMN_X, row, look);
      }),
    ];

    this.addHitZones();
  }

  render(events: readonly DayEvent[]): void {
    for (const event of events) this.playEvent(event);

    this.seats.forEach((view, seat) => view.show(this.day.seats[seat] ?? null));
    this.plates.forEach((view, index) =>
      view.show(this.day.plates[index] ?? null, index === this.selectedPlateIndex),
    );
    this.trash.setAlpha(this.selectedPlateIndex === null ? DISABLED_ALPHA : 1);

    const isLit = isBlinkOn(this.scene.time.now, BURN_WARNING_BLINK_MS);
    this.day.ovens.forEach((oven, index) => {
      const isAboutToBurn = this.day.isAboutToBurn(index);
      this.ovens[index]?.show(oven, { isAboutToBurn, isLit });
    });

    for (const { station, view } of this.buttons) view.setDimmed(!this.isStationEnabled(station));

    const [goal] = this.day.config.goals;
    this.moneyText.setText(`돈 ${this.day.money} / 목표 ${goal}`);
    const { comboStreak, comboMultiplier } = this.day;
    // 왼쪽 자리 단체 손님의 말풍선에 닿지 않게 짧게 쓴다
    this.comboText.setText(
      comboStreak > 0 ? `콤보 ${comboStreak} 팁×${comboMultiplier.toFixed(1)}` : '',
    );
    const rushLabel = this.day.isRushHour ? '러시아워! ' : '';
    const clock =
      this.day.phase === 'open'
        ? `${rushLabel}남은 시간 ${formatClock(this.day.remainingMs)}`
        : '마감! 남은 손님만 받아요';
    this.timerText.setText(`${this.options.title} · ${clock}`);
    this.statsText.setText(`내준 손님 ${this.day.servedCount} · 놓친 손님 ${this.day.lostCount}`);
  }

  /** 고른 접시 번호. 없으면 null */
  get selectedPlate(): number | null {
    return this.selectedPlateIndex;
  }

  /** 튜토리얼이 테두리를 두르고 짚을 자리. 오늘 없는 재료면 null */
  targetRect(target: TutorialTarget): Rect | null {
    switch (target.kind) {
      case 'sheet':
      case 'cream': {
        const button = this.buttons.find(
          ({ station }) => station.kind === target.kind && station.id === target.id,
        );
        return button?.rect ?? null;
      }
      case 'oven':
        return ovenRect(target.index);
      case 'plate':
        return plateHitRect(target.index);
      case 'seat':
        return seatMarkRect(target.index, this.day.config.seatCount);
      case 'trash':
        return TRASH;
    }
  }

  // ── 누르기 ──────────────────────────────────────────

  private addHitZones(): void {
    const { seatCount } = this.day.config;
    for (let seat = 0; seat < seatCount; seat++) {
      this.addZone(seatHitRect(seat, seatCount), () => this.onSeat(seat));
    }
    this.day.plates.forEach((_, plate) => {
      this.addZone(plateHitRect(plate), () => this.onPlate(plate));
    });
    this.day.ovens.forEach((_, oven) => {
      this.addZone(ovenHitRect(oven), () => this.onOven(oven));
    });
    this.addZone(TRASH_HIT, () => this.onTrash());
  }

  private onSeat(seat: number): void {
    const result = this.day.serve(seat, this.selectedPlateIndex);
    if (result === 'served') this.selectedPlateIndex = null;
  }

  private onPlate(plate: number): void {
    if (this.day.plates[plate] === null || this.selectedPlateIndex === plate) {
      this.selectedPlateIndex = null;
    } else {
      this.selectedPlateIndex = plate;
    }
  }

  private onOven(oven: number): void {
    if (this.day.clearBurnt(oven)) return;
    const plate = this.day.takeFromOven(oven);
    // 방금 시트를 받은 접시를 골라 둬야 바로 크림·토핑을 이어서 올릴 수 있다
    if (plate !== null) this.selectedPlateIndex = plate;
  }

  private onTrash(): void {
    if (this.selectedPlateIndex === null) return;
    this.day.trash(this.selectedPlateIndex);
    this.selectedPlateIndex = null;
  }

  private onStation(station: Station): void {
    switch (station.kind) {
      case 'sheet':
        this.day.bake(station.id);
        return;
      case 'cream':
        this.selectedPlateIndex =
          this.day.addCream(station.id, this.selectedPlateIndex) ?? this.selectedPlateIndex;
        return;
      case 'topping':
        this.selectedPlateIndex =
          this.day.addTopping(station.id, this.selectedPlateIndex) ?? this.selectedPlateIndex;
        return;
    }
  }

  private isStationEnabled(station: Station): boolean {
    switch (station.kind) {
      case 'sheet':
        return this.day.canBake();
      case 'cream':
        return this.day.canAddCream(this.selectedPlateIndex);
      case 'topping':
        return this.day.canAddTopping(this.selectedPlateIndex);
    }
  }

  // ── 연출 ────────────────────────────────────────────

  private playEvent(event: DayEvent): void {
    const { seatCount } = this.day.config;
    switch (event.type) {
      case 'served':
        this.floatOverSeat(event.seat, seatCount, `+${event.earned}`, TEXT_COLORS.earned);
        return;
      case 'rejected':
        this.floatOverSeat(event.seat, seatCount, '이게 아니야!', TEXT_COLORS.angry);
        return;
      case 'customer-left':
        this.floatOverSeat(event.seat, seatCount, '흥!', TEXT_COLORS.angry);
        return;
      case 'burnt': {
        const rect = ovenRect(event.oven);
        this.showFloatingText(rectCenterX(rect), rect.top, '탔다!', TEXT_COLORS.angry);
        return;
      }
      case 'rush-started':
        this.timerText.setColor(TEXT_COLORS.angry);
        this.showFloatingText(
          GAME_WIDTH / 2,
          RUSH_TEXT_BOTTOM,
          '러시아워!',
          TEXT_COLORS.angry,
          RUSH_TEXT,
        );
        return;
      case 'closing':
        this.timerText.setColor(TEXT_COLORS.normal);
        return;
      case 'baked':
      case 'customer-arrived':
      case 'closed':
        return;
    }
  }

  /** 잘못 냈다가 바로 맞게 내면 두 글자가 겹쳐 읽을 수 없다. 자리마다 마지막 것만 남긴다 */
  private floatOverSeat(seat: number, seatCount: number, text: string, color: string): void {
    this.seatFloats.get(seat)?.setVisible(false);
    const centerX = seatCenterX(seat, seatCount);
    this.seatFloats.set(seat, this.showFloatingText(centerX, FLOATING_TEXT.bottom, text, color));
  }

  /** 글자가 잠깐 떠올랐다가 사라진다. bottom은 글자 아래쪽이 시작하는 높이 */
  private showFloatingText(
    centerX: number,
    bottom: number,
    text: string,
    color: string,
    { scale, durationMs } = { scale: 1, durationMs: FLOATING_TEXT_MS },
  ): PixelText {
    const label = this.addText(centerX, bottom, text, color).setOrigin(0.5, 1).setScale(scale);
    this.scene.tweens.add({
      targets: label,
      y: bottom - FLOATING_TEXT.rise,
      duration: durationMs,
      ease: 'Quad.easeOut',
      // 키운 글자는 Phaser가 좌표를 반올림해 주지 않아서 움직이는 동안 픽셀이 어긋난다
      onUpdate: () => label.setY(Math.round(label.y)),
      onComplete: () => label.destroy(),
    });
    return label;
  }

  // ── 만들기 도우미 ────────────────────────────────────

  private addText(
    x: number,
    y: number,
    text: string,
    color: string,
    align?: PixelTextOptions['align'],
  ): PixelText {
    return addPixelText(this.scene, { x, y, text, color, align });
  }

  private addShopSign(shopName: string): void {
    const { centerX, top, height, paddingX } = SHOP_SIGN;
    const panel = this.scene.add.graphics();
    const textY = centeredTextY(top, height);
    const label = this.addText(centerX, textY, shopName, TEXT_COLORS.accent, 'center');
    const width = label.width + paddingX * 2;
    drawPanel(panel, { left: Math.round(centerX - width / 2), top, width, height }, true);
  }

  private addButton(
    station: Station,
    column: number,
    row: number,
    look: Pick<TextButtonOptions, 'label' | 'icon'>,
  ): StationButton {
    const rect = stationButtonRect(column, row);
    const view = new TextButton(this.scene, {
      ...look,
      rect,
      onPress: () => this.onStation(station),
      hitPadding: BUTTON_HIT_PADDING,
    });
    return { station, rect, view: this.scene.add.existing(view) };
  }

  private addSideButton(rect: Rect, label: string, onPress: () => void): void {
    const hitPadding = SIDE_BUTTON_HIT_PADDING;
    this.scene.add.existing(new TextButton(this.scene, { rect, label, onPress, hitPadding }));
  }

  private addZone(rect: Rect, onPress: () => void): void {
    addHitZone(this.scene, rect, onPress);
  }
}

/** 남은 시간을 2:05처럼 보여 준다. 1초라도 남았으면 올려서 센다 */
function formatClock(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
