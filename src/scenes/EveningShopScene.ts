import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import {
  buyInEvening,
  eveningItems,
  eveningOffer,
  eveningShopLine,
  windowSeatOf,
  type EveningItemId,
} from '../core/alley/eveningShop';
import type { Journey } from '../core/alley/journey';
import { addCoins } from '../core/economy';
import { signName } from '../core/shopName';
import { MENU } from '../data/music/menu';
import { SPEAKER_NAMES } from '../data/story';
import { decorationsAt } from '../data/upgrades';
import { attachShopDebug } from '../debug/shopDebug';
import { isDebugMode } from '../debug/urlOptions';
import { journeyStore } from '../storage/journeyStore';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { SpeechBubble } from '../ui/SpeechBubble';
import { TextButton } from '../ui/TextButton';
import { addCoinCounter, type CoinCounter } from '../ui/menuHeader';
import type { Rect } from '../ui/rect';
import { screenShapeOf } from '../ui/screen';
import { drawHighlight, drawPanel } from '../ui/shapes';
import { TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import {
  JourneyPass,
  goToEveningStory,
  goToTitle,
  readEveningShop,
  type EveningShopRequest,
  type ResumableScene,
} from './navigation';
import { ShopRow } from './shop/ShopRow';
import { addSoundButton } from './soundButton';
import { StoryStage, type StoryStageOptions } from './story/StoryStage';
import { DECOR_PLACES } from './story/stageLayout';
import type { StageCut } from './story/stageView';

interface Layout {
  /** 가게 안. viewWidth는 판에 안 가리는 폭을 무대 좌표로 적은 것이고, top은 무대 좌표 0이 놓이는 화면 높이다 */
  readonly stage: { readonly viewWidth: number; readonly top: number };
  /** 파는 것을 늘어놓는 판. 가게 안을 다 못 가려서 남는 데까지 덮는다 */
  readonly panel: Rect;
  /** 며칠째인지와 모은 돈을 적는 줄 */
  readonly header: Rect;
  /** 파는 것들이 들어가는 칸. 몇 가지를 파느냐에 따라 한 줄의 높이가 달라진다 */
  readonly rows: Rect;
  /** 새미의 말풍선 */
  readonly bubble: Rect;
  readonly leave: Rect;
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 왼쪽에 가게 안, 오른쪽에 파는 것
  wide: {
    stage: { viewWidth: 152, top: 0 },
    panel: { left: 304, top: -4, width: 340, height: 368 },
    header: { left: 316, top: 6, width: 284, height: 28 },
    rows: { left: 312, top: 40, width: 320, height: 254 },
    bubble: { left: 8, top: 252, width: 288, height: 76 },
    leave: { left: 392, top: 304, width: 160, height: 36 },
  },
  // 위에 가게 안, 아래에 파는 것
  tall: {
    stage: { viewWidth: 180, top: -20 },
    panel: { left: -4, top: 220, width: 368, height: 424 },
    header: { left: 16, top: 226, width: 332, height: 28 },
    rows: { left: 8, top: 256, width: 344, height: 246 },
    bubble: { left: 8, top: 514, width: 344, height: 70 },
    leave: { left: 100, top: 590, width: 160, height: 36 },
  },
};
const ROW = { gap: 4, maxHeight: 52 } as const;
/** 창가 자리와 양옆의 민구와 새미가 다 보이는 가운데. 무대 좌표다 */
const SEAT_VIEW_X = 128;

const AT_HOME: StageCut = {
  backdrop: 'shop-evening',
  actors: [
    { person: 'mingu', pose: 'stand', spot: 'window-left' },
    { person: 'saemi', pose: 'explain', spot: 'window-right' },
  ],
  cake: null,
};

/** 지금까지 산 것과, 새미가 설명하고 있는 것. 아직 아무것도 안 눌렀으면 selected가 null이다 */
interface Evening {
  readonly journey: Journey;
  readonly selected: EveningItemId | null;
}

/** 문을 닫은 저녁. 오늘까지 번 돈으로 오븐과 접시를 사거나 다온이 앉을 창가 자리를 꾸민다 */
export class EveningShopScene extends Phaser.Scene implements ResumableScene {
  private evening: Evening | null = null;

  constructor() {
    super('EveningShop');
  }

  init(data: unknown): void {
    const request = readEveningShop(data);
    this.evening = request && { journey: request.pass.journey, selected: request.selected };
  }

  resumeData(): object {
    if (!this.evening) return {};
    const { journey, selected } = this.evening;
    const request: EveningShopRequest = { pass: new JourneyPass(journey), selected };
    return request;
  }

  create(): void {
    // 어느 날 저녁인지 모르고 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.evening) {
      goToTitle(this, 'second');
      return;
    }
    let { evening } = this;
    const change = (next: Partial<Evening>) => {
      evening = { ...evening, ...next };
      this.evening = evening;
      refresh();
    };

    gameAudio.playMusic(MENU);
    const layout = LAYOUTS[screenShapeOf(this)];
    const stage = this.addStage(layout.stage, evening);
    const g = this.add.graphics();
    drawPanel(g, layout.panel, 'card');
    const coins = this.addHeader(layout.header, evening.journey);
    const ids = eveningItems(evening.journey);
    const rows = ids.map((id, index) => {
      const rect = rowRect(layout.rows, ids.length, index);
      const onBuy = () => {
        const bought = buyInEvening(evening.journey, id);
        if (bought) stage.refurnish(furnishingOf(bought));
        change({ journey: bought ?? evening.journey, selected: id });
        return bought !== null;
      };
      const onSelect = withClick(() => change({ selected: id }));
      return { id, row: new ShopRow(this, g, { rect, onSelect, onBuy }) };
    });
    const selection = this.add.graphics();
    const bubble = this.add.existing(new SpeechBubble(this, layout.bubble, SPEAKER_NAMES.saemi));
    const refresh = () => {
      const { journey, selected } = evening;
      // 번 돈은 이미 챙겨서 남은 것이 없다. 창을 닫아도 이 화면에서 이어진다
      journeyStore.keepEvening(journey, 0);
      coins.setCoins(journey.coins);
      selection.clear();
      for (const { id, row } of rows) {
        row.show(eveningOffer(journey, id));
        if (id === selected) drawHighlight(selection, row.rect);
      }
      bubble.say(eveningShopLine(journey, selected));
      stage.lookAt(viewXOf(evening), layout.stage.viewWidth, 'smooth');
    };
    refresh();

    this.add.existing(
      new TextButton(this, {
        rect: layout.leave,
        label: '오늘은 여기까지',
        onPress: () => goToEveningStory(this, evening.journey),
        isPrimary: true,
      }),
    );
    addSoundButton(this);
    if (isDebugMode()) {
      attachShopDebug(this, (amount) => change({ journey: addCoins(evening.journey, amount) }));
    }
  }

  /** 꾸미기와 창가 자리를 사면 바로 놓이는 가게 안. 민구와 새미가 창가 자리 양옆에 서 있다 */
  private addStage({ viewWidth, top }: Layout['stage'], evening: Evening): StoryStage {
    const options = {
      ...furnishingOf(evening.journey),
      shopName: signName(saveStore.data.shopName),
    };
    const stage = this.add.existing(new StoryStage(this, options)).setY(top);
    stage.show(AT_HOME, null);
    stage.lookAt(viewXOf(evening), viewWidth, 'instant');
    return stage;
  }

  private addHeader({ left, top, width, height }: Rect, { day, coins }: Journey): CoinCounter {
    addPixelText(this, {
      x: left,
      y: top,
      text: `${day}일차 저녁`,
      color: TEXT_COLORS.accent,
      scale: 2,
    });
    return addCoinCounter(this, { top, height, right: left + width }, coins);
  }
}

function furnishingOf(journey: Journey): Pick<StoryStageOptions, 'decorLevel' | 'windowSeat'> {
  return {
    decorLevel: journey.upgrades.decor,
    windowSeat: windowSeatOf(journey),
  };
}

/** 고른 것이 놓이는 곳. 오븐과 접시는 이 그림에 없는 주방에 놓여서 창가 자리를 그대로 본다 */
function viewXOf({ journey, selected }: Evening): number {
  if (selected !== 'decor') return SEAT_VIEW_X;
  // 마지막으로 산 것을 본다. 다음에 살 것을 보면 방금 산 것이 놓이는 게 안 보인다
  const shown = decorationsAt(Math.max(journey.upgrades.decor, 1)).at(-1);
  return shown ? DECOR_PLACES[shown].centerX : SEAT_VIEW_X;
}

function rowRect({ left, top, width, height }: Rect, count: number, index: number): Rect {
  const rowHeight = Math.min(ROW.maxHeight, Math.floor((height + ROW.gap) / count) - ROW.gap);
  return { left, top: top + index * (rowHeight + ROW.gap), width, height: rowHeight };
}
