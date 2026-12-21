import Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import { heartsLeft } from '../../core/customer';
import type { Day, DayEvent } from '../../core/day';
import { bakeProgress } from '../../core/oven';
import {
  CREAM_NAMES,
  SHEET_NAMES,
  TOPPING_NAMES,
  type CreamId,
  type SheetId,
  type ToppingId,
} from '../../data/recipes';
import { PixelText } from '../../ui/PixelText';
import {
  BODY,
  BUBBLE,
  BUTTON,
  CAKE_WIDTH,
  COUNTER,
  CREAM_COLUMN_X,
  FLOAT_RISE,
  HEAD,
  HEARTS,
  HUD_MARGIN_X,
  HUD_Y,
  OVEN,
  PLATE,
  PLATE_HIT,
  SEAT_HIT,
  SHEET_COLUMN_X,
  STATION_LABEL_Y,
  TOPPING_COLUMN_X,
  TRASH,
  WORKTABLE,
  buttonTop,
  ovenLeft,
  plateCenterX,
  seatCenterX,
} from './layout';
import {
  COLORS,
  CREAM_COLORS,
  HEART_WIDTH,
  SHEET_COLORS,
  TEXT_COLORS,
  TOPPING_COLORS,
  customerColor,
  drawCake,
  drawHeart,
  frameRect,
} from './placeholderArt';

const DISABLED_ALPHA = 0.4;
const FLOAT_MS = 700;

type Station =
  | { readonly kind: 'sheet'; readonly id: SheetId }
  | { readonly kind: 'cream'; readonly id: CreamId }
  | { readonly kind: 'topping'; readonly id: ToppingId };

interface StationButton {
  readonly station: Station;
  readonly left: number;
  readonly top: number;
  readonly label: PixelText;
}

/**
 * 하루 장사 화면. Day의 상태를 그리고, 누른 곳을 Day의 동작으로 바꿔 전달한다.
 * 어느 접시를 골랐는지(selectedPlate)만 화면이 직접 가진다.
 */
export class KitchenView {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly moneyText: PixelText;
  private readonly statsText: PixelText;
  private readonly ovenStatusTexts: PixelText[];
  private readonly buttons: StationButton[];
  private selectedPlate: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly day: Day,
  ) {
    scene.cameras.main.setBackgroundColor(COLORS.background);
    this.drawBackdrop(scene.add.graphics());
    this.graphics = scene.add.graphics();

    this.moneyText = this.addText(HUD_MARGIN_X, HUD_Y, '', TEXT_COLORS.money);
    this.statsText = this.addText(GAME_WIDTH - HUD_MARGIN_X, HUD_Y, '', TEXT_COLORS.normal);
    this.statsText.setOrigin(1, 0);

    this.addText(ovenLeft(0), STATION_LABEL_Y, '오븐', TEXT_COLORS.normal);
    this.addText(SHEET_COLUMN_X, STATION_LABEL_Y, '시트', TEXT_COLORS.normal);
    this.addText(CREAM_COLUMN_X, STATION_LABEL_Y, '크림', TEXT_COLORS.normal);
    this.addText(TOPPING_COLUMN_X, STATION_LABEL_Y, '토핑', TEXT_COLORS.normal);
    this.addText(TRASH.x, TRASH.top + TRASH.height + 4, '버리기', TEXT_COLORS.normal).setOrigin(
      0.5,
      0,
    );
    this.addText(GAME_WIDTH - HUD_MARGIN_X, 344, 'R 다시 시작', TEXT_COLORS.hint).setOrigin(1, 0);

    this.ovenStatusTexts = day.ovens.map((_, index) =>
      this.addText(
        ovenLeft(index) + OVEN.width / 2,
        OVEN.top + OVEN.height + 2,
        '',
        TEXT_COLORS.normal,
      ).setOrigin(0.5, 0),
    );

    const { menu } = day.config;
    this.buttons = [
      ...menu.sheets.map((id, row) =>
        this.addButton({ kind: 'sheet', id }, SHEET_COLUMN_X, row, SHEET_NAMES[id]),
      ),
      ...menu.creams.map((id, row) =>
        this.addButton({ kind: 'cream', id }, CREAM_COLUMN_X, row, CREAM_NAMES[id]),
      ),
      ...menu.toppings.map((id, row) =>
        this.addButton({ kind: 'topping', id }, TOPPING_COLUMN_X, row, TOPPING_NAMES[id]),
      ),
    ];

    this.addHitZones();
  }

  render(events: readonly DayEvent[]): void {
    for (const event of events) this.playEvent(event);

    const g = this.graphics;
    g.clear();
    this.drawCustomers(g);
    this.drawPlates(g);
    this.drawTrash(g);
    this.drawOvens(g);
    this.drawButtons(g);

    this.moneyText.setText(`돈 ${this.day.money}`);
    this.statsText.setText(`내준 손님 ${this.day.served} · 놓친 손님 ${this.day.lost}`);
  }

  // ── 누르기 ──────────────────────────────────────────

  private addHitZones(): void {
    const { seatCount } = this.day.config;
    for (let seat = 0; seat < seatCount; seat++) {
      const centerX = seatCenterX(seat, seatCount);
      this.addZone(
        centerX - SEAT_HIT.width / 2,
        SEAT_HIT.top,
        SEAT_HIT.width,
        SEAT_HIT.height,
        () => this.onSeat(seat),
      );
    }

    this.day.plates.forEach((_, plate) => {
      const left = plateCenterX(plate) - PLATE_HIT.width / 2;
      this.addZone(left, PLATE_HIT.top, PLATE_HIT.width, PLATE_HIT.height, () =>
        this.onPlate(plate),
      );
    });

    this.day.ovens.forEach((_, oven) => {
      this.addZone(ovenLeft(oven), OVEN.top, OVEN.width, OVEN.height, () => this.onOven(oven));
    });

    this.addZone(TRASH.x - TRASH.width / 2, TRASH.top, TRASH.width, TRASH.height, () =>
      this.onTrash(),
    );

    for (const button of this.buttons) {
      this.addZone(button.left, button.top, BUTTON.width, BUTTON.height, () =>
        this.onStation(button.station),
      );
    }
  }

  private onSeat(seat: number): void {
    const result = this.day.serve(seat, this.selectedPlate);
    if (result === 'served') this.selectedPlate = null;
  }

  private onPlate(plate: number): void {
    if (this.day.plates[plate] === null || this.selectedPlate === plate) {
      this.selectedPlate = null;
    } else {
      this.selectedPlate = plate;
    }
  }

  private onOven(oven: number): void {
    const plate = this.day.takeFromOven(oven);
    // 방금 시트를 받은 접시를 골라 둬야 바로 크림·토핑을 이어서 올릴 수 있다
    if (plate !== null) this.selectedPlate = plate;
  }

  private onTrash(): void {
    if (this.selectedPlate === null) return;
    this.day.trash(this.selectedPlate);
    this.selectedPlate = null;
  }

  private onStation(station: Station): void {
    switch (station.kind) {
      case 'sheet':
        this.day.bake(station.id);
        return;
      case 'cream':
        this.selectedPlate =
          this.day.addCream(station.id, this.selectedPlate) ?? this.selectedPlate;
        return;
      case 'topping':
        this.selectedPlate =
          this.day.addTopping(station.id, this.selectedPlate) ?? this.selectedPlate;
        return;
    }
  }

  private isStationEnabled(station: Station): boolean {
    switch (station.kind) {
      case 'sheet':
        return this.day.canBake();
      case 'cream':
        return this.day.canAddCream(this.selectedPlate);
      case 'topping':
        return this.day.canAddTopping(this.selectedPlate);
    }
  }

  // ── 연출 ────────────────────────────────────────────

  private playEvent(event: DayEvent): void {
    const { seatCount } = this.day.config;
    switch (event.type) {
      case 'served':
        this.float(seatCenterX(event.seat, seatCount), `+${event.earned}`, TEXT_COLORS.earned);
        return;
      case 'rejected':
        this.float(seatCenterX(event.seat, seatCount), '이게 아니야!', TEXT_COLORS.angry);
        return;
      case 'customer-left':
        this.float(seatCenterX(event.seat, seatCount), '흥!', TEXT_COLORS.angry);
        return;
      case 'baked':
      case 'customer-arrived':
        return;
    }
  }

  private float(centerX: number, text: string, color: string): void {
    const startY = HEAD.top - 4;
    const label = this.addText(centerX, startY, text, color).setOrigin(0.5, 1);
    this.scene.tweens.add({
      targets: label,
      y: startY - FLOAT_RISE,
      duration: FLOAT_MS,
      ease: 'Quad.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  // ── 그리기 ──────────────────────────────────────────

  private drawBackdrop(g: Phaser.GameObjects.Graphics): void {
    g.fillStyle(COLORS.worktable);
    g.fillRect(0, WORKTABLE.top, GAME_WIDTH, WORKTABLE.height);
    g.fillStyle(COLORS.counter);
    g.fillRect(0, COUNTER.top, GAME_WIDTH, COUNTER.height);
    g.fillStyle(COLORS.counterEdge);
    g.fillRect(0, COUNTER.top + COUNTER.height - 2, GAME_WIDTH, 2);
  }

  private drawCustomers(g: Phaser.GameObjects.Graphics): void {
    const { seatCount, patienceHearts, msPerHeart } = this.day.config;
    this.day.seats.forEach((customer, seat) => {
      if (!customer) return;
      const centerX = seatCenterX(seat, seatCount);

      const bubbleLeft = centerX - BUBBLE.width / 2;
      g.fillStyle(COLORS.bubble);
      g.fillRect(bubbleLeft, BUBBLE.top, BUBBLE.width, BUBBLE.height);
      frameRect(g, bubbleLeft, BUBBLE.top, BUBBLE.width, BUBBLE.height, COLORS.border);
      g.fillStyle(COLORS.border);
      g.fillRect(centerX - 2, BUBBLE.top + BUBBLE.height, 4, 3);
      drawCake(g, customer.order, centerX, BUBBLE.top + BUBBLE.height - 6, CAKE_WIDTH);

      g.fillStyle(COLORS.head);
      g.fillRect(centerX - HEAD.size / 2, HEAD.top, HEAD.size, HEAD.size);
      g.fillStyle(customerColor(customer.id));
      g.fillRect(centerX - BODY.width / 2, BODY.top, BODY.width, BODY.height);

      const hearts = heartsLeft(customer, msPerHeart);
      const rowWidth = patienceHearts * HEART_WIDTH + (patienceHearts - 1) * HEARTS.gap;
      const rowLeft = Math.round(centerX - rowWidth / 2);
      for (let i = 0; i < patienceHearts; i++) {
        const color = i < hearts ? COLORS.heartFull : COLORS.heartEmpty;
        drawHeart(g, rowLeft + i * (HEART_WIDTH + HEARTS.gap), HEARTS.top, color);
      }
    });
  }

  private drawPlates(g: Phaser.GameObjects.Graphics): void {
    this.day.plates.forEach((plate, index) => {
      const centerX = plateCenterX(index);

      if (index === this.selectedPlate) {
        const left = centerX - PLATE_HIT.width / 2;
        frameRect(g, left, PLATE_HIT.top, PLATE_HIT.width, PLATE_HIT.height, COLORS.selection);
        frameRect(
          g,
          left + 1,
          PLATE_HIT.top + 1,
          PLATE_HIT.width - 2,
          PLATE_HIT.height - 2,
          COLORS.selection,
        );
      }

      g.fillStyle(COLORS.plate);
      g.fillRect(centerX - PLATE.width / 2, PLATE.top, PLATE.width, PLATE.height);
      g.fillStyle(COLORS.plateEdge);
      g.fillRect(centerX - PLATE.width / 2, PLATE.top + PLATE.height - 1, PLATE.width, 1);

      if (plate) drawCake(g, plate, centerX, PLATE.top, CAKE_WIDTH);
    });
  }

  private drawTrash(g: Phaser.GameObjects.Graphics): void {
    const left = TRASH.x - TRASH.width / 2;
    const active = this.selectedPlate !== null;
    const alpha = active ? 1 : DISABLED_ALPHA;
    g.fillStyle(COLORS.trash, alpha);
    g.fillRect(left + 2, TRASH.top + 6, TRASH.width - 4, TRASH.height - 6);
    g.fillStyle(COLORS.trashLid, alpha);
    g.fillRect(left, TRASH.top + 2, TRASH.width, 4);
    g.fillRect(left + TRASH.width / 2 - 4, TRASH.top, 8, 2);
  }

  private drawOvens(g: Phaser.GameObjects.Graphics): void {
    this.day.ovens.forEach((oven, index) => {
      const left = ovenLeft(index);
      g.fillStyle(COLORS.oven);
      g.fillRect(left, OVEN.top, OVEN.width, OVEN.height);
      frameRect(g, left, OVEN.top, OVEN.width, OVEN.height, COLORS.ovenEdge);

      const windowLeft = left + 12;
      const windowTop = OVEN.top + 8;
      const windowWidth = OVEN.width - 24;
      g.fillStyle(COLORS.ovenWindow);
      g.fillRect(windowLeft, windowTop, windowWidth, 30);
      if (oven.status !== 'empty') {
        g.fillStyle(SHEET_COLORS[oven.sheet]);
        g.fillRect(windowLeft + 16, windowTop + 14, windowWidth - 32, 12);
      }

      const barLeft = left + 8;
      const barTop = OVEN.top + 46;
      const barWidth = OVEN.width - 16;
      g.fillStyle(COLORS.progressTrack);
      g.fillRect(barLeft, barTop, barWidth, 6);
      g.fillStyle(oven.status === 'done' ? COLORS.progressDone : COLORS.progressBaking);
      g.fillRect(barLeft, barTop, Math.round(barWidth * bakeProgress(oven)), 6);

      const status = { empty: '', baking: '굽는 중', done: '완성!' }[oven.status];
      this.ovenStatusTexts[index]?.setText(status);
    });
  }

  private drawButtons(g: Phaser.GameObjects.Graphics): void {
    for (const button of this.buttons) {
      const alpha = this.isStationEnabled(button.station) ? 1 : DISABLED_ALPHA;
      g.fillStyle(COLORS.button, alpha);
      g.fillRect(button.left, button.top, BUTTON.width, BUTTON.height);
      frameRect(g, button.left, button.top, BUTTON.width, BUTTON.height, COLORS.border, alpha);
      g.fillStyle(stationColor(button.station), alpha);
      g.fillRect(button.left + 6, button.top + 6, 16, 16);
      // 생크림처럼 밝은 색도 버튼 바탕에 묻히지 않게 테두리를 두른다
      frameRect(g, button.left + 6, button.top + 6, 16, 16, COLORS.border, alpha);
      button.label.setAlpha(alpha);
    }
  }

  // ── 만들기 도우미 ────────────────────────────────────

  private addText(x: number, y: number, text: string, color: string): PixelText {
    return this.scene.add.existing(new PixelText(this.scene, { x, y, text, color }));
  }

  private addButton(station: Station, left: number, row: number, name: string): StationButton {
    const top = buttonTop(row);
    const label = this.addText(left + 28, top + 8, name, TEXT_COLORS.normal);
    return { station, left, top, label };
  }

  private addZone(x: number, y: number, width: number, height: number, onPress: () => void): void {
    this.scene.add
      .zone(x, y, width, height)
      .setOrigin(0)
      .setInteractive({ useHandCursor: true })
      .on(Phaser.Input.Events.POINTER_DOWN, onPress);
  }
}

function stationColor(station: Station): number {
  switch (station.kind) {
    case 'sheet':
      return SHEET_COLORS[station.id];
    case 'cream':
      return CREAM_COLORS[station.id];
    case 'topping':
      return TOPPING_COLORS[station.id];
  }
}
