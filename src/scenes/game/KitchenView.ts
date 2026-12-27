import Phaser from 'phaser';
import { cuesFor } from '../../audio/dayCues';
import { gameAudio } from '../../audio/gameAudio';
import type { Day, DayEvent } from '../../core/day';
import type { TutorialTarget } from '../../core/tutorial';
import type { FriendId } from '../../data/alley/neighbors';
import { CREAM_NAMES, SHEET_NAMES, TOPPING_NAMES, type Ingredient } from '../../data/recipes';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { TextButton, type TextButtonOptions } from '../../ui/TextButton';
import { isBlinkOn } from '../../ui/blink';
import { addHitZone } from '../../ui/hitZone';
import { rectCenterX, type Rect } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { DISABLED_ALPHA, TEXT_COLORS } from '../../ui/theme';
import { EventEffects } from './EventEffects';
import { FavorView } from './FavorView';
import { MinguView } from './MinguView';
import { OvenView } from './OvenView';
import { PlateView } from './PlateView';
import { SeatView } from './SeatView';
import { TeaView } from './TeaView';
import {
  LEAVE_BUTTON_HIT_PADDING,
  ingredientColumnLeft,
  ingredientHitPadding,
  ingredientRect,
  ovenHitRect,
  ovenRect,
  plateHitRect,
  seatCenterX,
  seatHitRect,
  seatMarkRect,
  type IngredientColumn,
  type KitchenLayout,
  type PlacedButton,
  type TextPlace,
} from './layout';
import { addShopBackdrop, addShopSign } from './shopBackdrop';

/** 타기 직전 오븐이 켜졌다 꺼지는 간격 */
const BURN_WARNING_BLINK_MS = 250;

interface StationButton {
  readonly station: Ingredient;
  readonly rect: Rect;
  readonly view: TextButton;
}

export interface KitchenViewOptions {
  /** 위쪽 남은 시간 앞에 붙는 이름 (3일차) */
  readonly title: string;
  readonly shopName: string;
  /** 산 꾸미기 단계. 가게 모습이 달라진다 */
  readonly decorLevel: number;
  /** 오늘의 부탁을 한 이웃. 새미의 부탁이거나 부탁이 없으면 null */
  readonly favorFrom: FriendId | null;
  /** 인기 재료에 표시를 붙일지. 골목에서 소문을 못 들은 날에는 인기 재료가 있어도 모른다 */
  readonly isPopularKnown: boolean;
  /** 처음부터 골라 둘 접시. 화면을 돌려서 새로 만들 때 잇는다 */
  readonly selectedPlate: number | null;
  readonly onRestart: () => void;
  readonly onQuit: () => void;
}

/**
 * 하루 장사 화면. Day의 상태를 그리고, 누른 곳을 Day의 동작으로 바꿔 전달한다.
 * 어느 접시를 골랐는지(selectedPlate)만 화면이 직접 가진다.
 * 손님·접시·오븐을 어떻게 그리는지는 각 View에, 일어난 일을 보여 주는 움직임은 EventEffects에,
 * 어디에 놓는지는 layout.ts에 있다.
 */
export class KitchenView {
  private readonly seats: readonly SeatView[];
  private readonly plates: readonly PlateView[];
  private readonly ovens: readonly OvenView[];
  /** 냉차를 안 파는 날은 null */
  private readonly tea: TeaView | null;
  private readonly mingu: MinguView;
  private readonly trash: Phaser.GameObjects.Image;
  private readonly moneyText: PixelText;
  private readonly comboText: PixelText;
  private readonly timerText: PixelText;
  private readonly statsText: PixelText;
  /** 부탁이 없는 날은 null */
  private readonly favor: FavorView | null;
  private readonly buttons: readonly StationButton[];
  private readonly effects: EventEffects;
  private selectedPlateIndex: number | null;

  constructor(
    private readonly scene: Phaser.Scene,
    /** 어디에 놓는지. 튜토리얼처럼 주방 위에 얹는 것도 이 배치를 따른다 */
    readonly layout: KitchenLayout,
    private readonly day: Day,
    private readonly options: KitchenViewOptions,
  ) {
    this.selectedPlateIndex = options.selectedPlate;
    addShopBackdrop(scene, layout, options.decorLevel);
    addShopSign(scene, layout, options.shopName);

    const { patienceHearts, menu, favor, tea } = day.config;
    const popular = options.isPopularKnown ? menu.popular : undefined;
    this.seats = day.seats.map((_, seat) => {
      const centerX = seatCenterX(layout, seat);
      return scene.add.existing(new SeatView(scene, layout, centerX, patienceHearts));
    });
    this.plates = day.plates.map((_, index) =>
      scene.add.existing(new PlateView(scene, layout, index)),
    );
    this.ovens = day.ovens.map((_, index) =>
      scene.add.existing(new OvenView(scene, ovenRect(layout, index))),
    );
    this.tea = tea && scene.add.existing(new TeaView(scene, layout, tea));
    this.mingu = scene.add.existing(new MinguView(scene, layout));
    const { trash, ovenLabelY, ingredients } = layout;
    this.trash = scene.add.image(trash.left, trash.top, SPRITE_KEYS.trash).setOrigin(0);

    this.moneyText = this.addText(layout.moneyText, '', TEXT_COLORS.accent);
    this.comboText = this.addText(layout.comboText, '', TEXT_COLORS.earned);
    this.timerText = this.addText(layout.timerText, '', timerColor(day));
    this.statsText = this.addText(layout.statsText, '');

    this.favor =
      favor && scene.add.existing(new FavorView(scene, layout, favor, options.favorFrom));

    this.addText({ x: ovenRect(layout, 0).left, y: ovenLabelY }, '오븐');
    const labelColumn = (column: IngredientColumn, label: string) =>
      this.addText({ x: ingredientColumnLeft(layout, column), y: ingredients.labelY }, label);
    labelColumn('sheet', '시트');
    labelColumn('cream', '크림');
    // 1~2일차는 토핑이 없다
    if (menu.toppings.length > 0) labelColumn('topping', '토핑');

    const trashLabel = { x: rectCenterX(trash), y: trash.top + trash.height } as const;
    this.addText({ ...trashLabel, align: 'center' }, '버리기');

    this.addLeaveButton(layout.quit, options.onQuit);
    this.addLeaveButton(layout.restart, options.onRestart);

    this.buttons = [
      ...menu.sheets.map((id, row) =>
        this.addButton({ kind: 'sheet', id }, row, {
          label: SHEET_NAMES[id],
          icon: SPRITE_KEYS.sheetIcon(id),
          badge: popularBadge(id === popular?.sheet),
        }),
      ),
      ...menu.creams.map((id, row) =>
        this.addButton({ kind: 'cream', id }, row, {
          label: CREAM_NAMES[id],
          icon: SPRITE_KEYS.creamIcon(id),
          badge: popularBadge(id === popular?.cream),
        }),
      ),
      ...menu.toppings.map((id, row) =>
        this.addButton({ kind: 'topping', id }, row, {
          label: TOPPING_NAMES[id],
          icon: SPRITE_KEYS.toppingIcon(id),
          badge: popularBadge(id === popular?.topping),
        }),
      ),
    ];

    this.addHitZones();
    this.effects = new EventEffects(scene, {
      layout,
      seats: this.seats,
      moneyText: this.moneyText,
    });
  }

  render(events: readonly DayEvent[]): void {
    for (const event of events) {
      this.effects.play(event);
      this.colorTimer(event);
      for (const { id, ...options } of cuesFor(event)) gameAudio.playSfx(id, options);
      this.mingu.react(event);
    }
    this.mingu.show(this.day.ovens.some((oven) => oven.status === 'baking'));

    const { isScared } = this.day;
    this.seats.forEach((view, seat) => view.show(this.day.seats[seat] ?? null, isScared));
    this.plates.forEach((view, index) =>
      view.show(this.day.plates[index] ?? null, index === this.selectedPlateIndex),
    );
    this.trash.setAlpha(this.selectedPlateIndex === null ? DISABLED_ALPHA : 1);

    const isLit = isBlinkOn(this.scene.time.now, BURN_WARNING_BLINK_MS);
    this.day.ovens.forEach((oven, index) => {
      const isAboutToBurn = this.day.isAboutToBurn(index);
      this.ovens[index]?.show(oven, { isAboutToBurn, isLit });
    });
    this.tea?.show(this.day.glass);

    for (const { station, view } of this.buttons) view.setDimmed(!this.isStationEnabled(station));

    const [goal] = this.day.config.goals;
    this.moneyText.setText(`돈 ${this.day.money - this.effects.moneyInFlight} / 목표 ${goal}`);
    const { comboStreak, comboMultiplier } = this.day;
    this.comboText.setText(
      comboStreak > 0 ? `콤보 ${comboStreak} 팁×${comboMultiplier.toFixed(1)}` : '',
    );
    const rushLabel = this.day.isRushHour ? '러시아워! ' : '';
    const clock =
      this.day.phase === 'open'
        ? `${rushLabel}남은 시간 ${formatClock(this.day.remainingMs)}`
        : '마감! 남은 손님만 받아요';
    this.timerText.setText(`${this.options.title} · ${clock}`);
    this.favor?.show(this.day.favorProgress);
    this.statsText.setText(`내준 손님 ${this.day.servedCount} · 놓친 손님 ${this.day.lostCount}`);
  }

  /** 글자색을 바꾸면 글자를 새로 그려서, 매 프레임이 아니라 바뀌는 순간에만 부른다 */
  private colorTimer(event: DayEvent): void {
    switch (event.type) {
      case 'rush-started':
      case 'rush-ended':
      case 'closing':
        this.timerText.setColor(timerColor(this.day));
    }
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
        return ovenRect(this.layout, target.index);
      case 'plate':
        return plateHitRect(this.layout, target.index);
      case 'seat':
        return seatMarkRect(this.layout, target.index);
      case 'trash':
        return this.layout.trash;
    }
  }

  // ── 누르기 ──────────────────────────────────────────

  private addHitZones(): void {
    const { layout } = this;
    this.day.seats.forEach((_, seat) => {
      this.addZone(seatHitRect(layout, seat), () => this.onSeat(seat));
    });
    this.day.plates.forEach((_, plate) => {
      this.addZone(plateHitRect(layout, plate), () => this.onPlate(plate));
    });
    this.day.ovens.forEach((_, oven) => {
      this.addZone(ovenHitRect(layout, oven), () => this.onOven(oven));
    });
    this.addZone(layout.trashHit, () => this.onTrash());
    if (this.tea) this.addZone(layout.teaCard, () => this.onGlass());
  }

  private onSeat(seat: number): void {
    if (this.day.glare(seat) || this.day.catchRunner(seat)) return;
    const result = this.day.serve(seat, this.selectedPlateIndex);
    if (result === 'served') this.selectedPlateIndex = null;
  }

  private onPlate(plate: number): void {
    const isEmpty = this.day.plates[plate] === null;
    const next = isEmpty || this.selectedPlateIndex === plate ? null : plate;
    if (next !== this.selectedPlateIndex) gameAudio.playSfx('click');
    this.selectedPlateIndex = next;
  }

  private onOven(oven: number): void {
    if (this.day.clearBurnt(oven)) {
      gameAudio.playSfx('click');
      return;
    }
    const plate = this.day.takeFromOven(oven);
    if (plate === null) return;
    gameAudio.playSfx('click');
    // 방금 시트를 받은 접시를 골라 둬야 바로 크림·토핑을 이어서 올릴 수 있다
    this.selectedPlateIndex = plate;
  }

  private onGlass(): void {
    if (this.day.pressGlass()) gameAudio.playSfx('click');
  }

  private onTrash(): void {
    if (this.selectedPlateIndex === null) return;
    gameAudio.playSfx('click');
    this.day.trash(this.selectedPlateIndex);
    this.selectedPlateIndex = null;
  }

  private onStation(station: Ingredient): void {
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

  private isStationEnabled(station: Ingredient): boolean {
    switch (station.kind) {
      case 'sheet':
        return this.day.canBake();
      case 'cream':
        return this.day.canAddCream(this.selectedPlateIndex);
      case 'topping':
        return this.day.canAddTopping(this.selectedPlateIndex);
    }
  }

  // ── 만들기 도우미 ────────────────────────────────────

  private addText(place: TextPlace, text: string, color: string = TEXT_COLORS.normal): PixelText {
    return addPixelText(this.scene, { ...place, text, color });
  }

  private addButton(
    station: Ingredient,
    row: number,
    look: Pick<TextButtonOptions, 'label' | 'icon' | 'badge'>,
  ): StationButton {
    const rect = ingredientRect(this.layout, station.kind, row);
    const view = new TextButton(this.scene, {
      ...look,
      rect,
      onPress: () => this.onStation(station),
      hitPadding: ingredientHitPadding(this.layout),
    });
    return { station, rect, view: this.scene.add.existing(view) };
  }

  private addLeaveButton(button: PlacedButton, onPress: () => void): void {
    const hitPadding = LEAVE_BUTTON_HIT_PADDING;
    this.scene.add.existing(new TextButton(this.scene, { ...button, onPress, hitPadding }));
  }

  private addZone(rect: Rect, onPress: () => void): void {
    addHitZone(this.scene, rect, onPress);
  }
}

function popularBadge(isPopular: boolean): string | undefined {
  return isPopular ? '인기' : undefined;
}

function timerColor(day: Day): string {
  return day.isRushHour ? TEXT_COLORS.angry : TEXT_COLORS.normal;
}

/** 남은 시간을 2:05처럼 보여 준다. 1초라도 남았으면 올려서 센다 */
function formatClock(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
