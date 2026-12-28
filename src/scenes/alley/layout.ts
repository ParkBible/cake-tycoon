import { STORY_STAGE_HEADROOM, STORY_STAGE_SCALE, type ScreenShape } from '../../config';
import type { Heading } from '../../core/alley/walker';
import type { ErrandId } from '../../data/alley/errands';
import type { DodgeMove } from '../../data/alley/fights';
import { KITTEN_REST_X } from '../../data/alley/street';
import type { RoomGuestId } from '../../data/alley/rooms';
import type { Point } from '../../ui/arc';
import type { Rect } from '../../ui/rect';
import type { TapArea } from './tapArea';

// 골목 화면 배치. 골목 안의 자리는 배경 그림(art/sprites/stage/alley.ts)과 같은 골목 좌표로 적고,
// StreetView가 STORY_STAGE_SCALE배로 키운다. LAYOUTS에 적은 것은 모두 화면 좌표다

export interface AlleyLayout {
  /** 골목 좌표 0이 놓이는 화면 높이 */
  readonly streetTop: number;
  /**
   * 민구가 놓이는 자리. 화면 왼쪽 끝에서 잰 골목 좌표.
   * 말할 때는 왼쪽 아래에 서는 큰 그림에 가리지 않게 오른쪽으로 비킨다
   */
  readonly anchorX: { readonly walk: number; readonly talk: number };
  /** 말하는 사람의 큰 그림이 가리는 화면 왼쪽의 폭. 골목 좌표 */
  readonly standingWidth: number;
  /** 날짜와 남은 해와 능력치 */
  readonly status: Rect;
  /** 가장 많이 쓰는 버튼 하나가 놓이는 자리. 골목에서는 가게로, 가게 안에서는 문 열기, 찻집에서는 나가기 */
  readonly mainButton: Rect;
  /** 그 위. 버튼이 둘일 때 쓴다 */
  readonly upperButton: Rect;
  /** 고르는 버튼 줄. 맨 아래 버튼의 아래쪽 끝을 맞추고 위로 쌓는다 */
  readonly choices: { readonly bottom: number; readonly width: number };
  /** 놀이하는 동안 힘과 바늘을 보여 주는 판 */
  readonly gamePanel: Pick<Rect, 'left' | 'top' | 'width'>;
  /** 차를 우리는 판. 할아버지와 단골들 얼굴은 위로 보인다 */
  readonly brewPanel: Rect;
  /** 재료를 손질하는 판. 새미와 민구는 위로 보인다 */
  readonly prepPanel: Rect;
  /** 싸울 때의 하트가 있는 판과, 양손 엄지에 닿는 큰 버튼 두 개 */
  readonly fight: { readonly panel: Rect; readonly buttons: Readonly<Record<DodgeMove, Rect>> };
  /** 오른 능력치나 받은 것을 잠깐 알리는 판 */
  readonly toast: Rect;
  /** 오늘의 준비 */
  readonly preparation: Rect;
  /** 오늘의 준비 옆에 위에서부터 차례로 붙이는 쪽지. 쪽지 안의 자리는 그 쪽지의 위쪽 끝에서 잰다 */
  readonly notes: {
    readonly centerX: number;
    readonly top: number;
    /** 이웃의 부탁 */
    readonly favor: {
      readonly width: number;
      readonly height: number;
      /** 누구의 부탁인지, 무엇인지, 얼마를 더 받는지, 장사를 건너뛰면 어떻게 되는지. 가운데를 맞춘다 */
      readonly textYs: readonly [who: number, goal: number, reward: number, skipping: number];
      /** 부탁을 한 줄에 적을지 두 줄로 나눌지 */
      readonly goalSeparator: ' ' | '\n';
    };
    /** 들은 소문. 둘이면 아래나 옆으로 step만큼 옮겨 적는다 */
    readonly rumor: { readonly width: number; readonly step: Point };
  };
}

export const LAYOUTS: Readonly<Record<ScreenShape, AlleyLayout>> = {
  wide: {
    streetTop: 0,
    anchorX: { walk: 150, talk: 206 },
    standingWidth: 90,
    status: { left: 8, top: 6, width: 168, height: 46 },
    mainButton: { left: 536, top: 318, width: 92, height: 32 },
    upperButton: { left: 536, top: 278, width: 92, height: 32 },
    choices: { bottom: 350, width: 220 },
    gamePanel: { left: 160, top: 264, width: 320 },
    brewPanel: { left: 160, top: 196, width: 320, height: 158 },
    prepPanel: { left: 160, top: 188, width: 320, height: 168 },
    fight: {
      panel: { left: 190, top: 282, width: 260, height: 58 },
      buttons: {
        duck: { left: 16, top: 278, width: 160, height: 66 },
        jump: { left: 464, top: 278, width: 160, height: 66 },
      },
    },
    toast: { left: 200, top: 10, width: 240, height: 62 },
    preparation: { left: 130, top: 20, width: 380, height: 320 },
    notes: {
      centerX: 574,
      top: 40,
      favor: { width: 116, height: 116, textYs: [10, 32, 72, 92], goalSeparator: '\n' },
      rumor: { width: 116, step: { x: 0, y: 38 } },
    },
  },
  tall: {
    streetTop: STORY_STAGE_HEADROOM * STORY_STAGE_SCALE,
    anchorX: { walk: 90, talk: 122 },
    // 세로 화면에서는 큰 그림이 골목보다 아래에 선다
    standingWidth: 0,
    status: { left: 8, top: 6, width: 168, height: 46 },
    mainButton: { left: 112, top: 576, width: 136, height: 40 },
    upperButton: { left: 112, top: 524, width: 136, height: 40 },
    choices: { bottom: 576, width: 280 },
    gamePanel: { left: 20, top: 488, width: 320 },
    brewPanel: { left: 20, top: 446, width: 320, height: 158 },
    prepPanel: { left: 20, top: 440, width: 320, height: 168 },
    fight: {
      panel: { left: 40, top: 468, width: 280, height: 58 },
      buttons: {
        duck: { left: 12, top: 540, width: 162, height: 84 },
        jump: { left: 186, top: 540, width: 162, height: 84 },
      },
    },
    toast: { left: 60, top: 70, width: 240, height: 62 },
    preparation: { left: 12, top: 150, width: 336, height: 320 },
    notes: {
      centerX: 180,
      top: 476,
      favor: { width: 200, height: 84, textYs: [8, 26, 44, 62], goalSeparator: ' ' },
      rumor: { width: 240, step: { x: 114, y: 0 } },
    },
  },
};

/** 쪽지와 쪽지 사이 */
export const NOTE_GAP = 6;
/** 소문 쪽지. 제목 아래에 소문마다 그림 하나와 글 두 줄을 적는다 */
export const RUMOR_NOTE = {
  titleY: 8,
  entriesTop: 26,
  bottomMargin: 6,
  /** 소문 하나가 차지하는 자리. 글은 그림 오른쪽에 적는다 */
  entry: { width: 106, height: 34, iconCenterX: 15, textX: 35, textY: 3 },
} as const;

/** 걸어가는 동안 머리 위에 뜨는 말풍선. 화면 좌표이고, bottom만 골목 좌표로 적은 꼬리 끝의 높이다 */
export const STREET_BUBBLE = {
  /** 글자 한 줄이 들어가는 폭. 두 줄까지 쓴다 */
  textWidth: 150,
  padding: { x: 8, y: 4 },
  /** 말하는 사람이 화면 밖에 있어도 이만큼은 안쪽에 뜬다 */
  edgeGap: 6,
  bottom: { person: 63, dog: 80 },
} as const;

// ── 골목 안의 자리 ──

/** 이웃과 민구의 발끝. 민구가 한 발 앞에 있어야 스쳐 지나갈 때도 잘 보인다 */
export const FEET_Y = { mingu: 116, cast: 112 } as const;
/**
 * 걷는 쪽마다 다른 행인의 발끝. 가게 쪽으로 붙어 걸어서 이웃 뒤를 지날 때도 두 얼굴이 다 보이고,
 * 마주 오는 사람과는 앞뒤로 비켜 간다. 의자와 가로등보다는 뒤, 산울타리보다는 앞이다
 */
export const PASSERBY_FEET_Y: Readonly<Record<Heading, number>> = { 1: 93, [-1]: 97 };

/** 그림의 아래쪽 가운데를 놓는 자리 */
interface Place {
  readonly x: number;
  readonly bottom: number;
}

export const TRUCK: Place = { x: 360, bottom: 106 };
/** 도랑에 빠져 있을 때 제자리에서 밀려난 거리 */
export const TRUCK_STUCK = { dx: 12, dy: 4 } as const;
export const TEA_SIGN: Place = { x: 506, bottom: 68 };
export const FLOWER_POT: Place = { x: 822, bottom: 100 };
/** 트럭에서 내려놓은 상자. 하나씩 쌓인다 */
export const BOXES: readonly Place[] = [
  { x: 372, bottom: 114 },
  { x: 396, bottom: 114 },
  { x: 384, bottom: 101 },
];
export const KITTEN = {
  /** 가로등 갓 위 */
  onLamp: { x: 557, bottom: 27 },
  /** 내려온 뒤에는 가로등 밑에 앉아 있다 */
  onGround: { x: KITTEN_REST_X, bottom: 108 },
} as const satisfies Readonly<Record<string, Place>>;
export const PUDDLE_BOTTOM = 119;

/** 머리 위에 뜨는 "!" 그림의 크기 */
export const MARK_SIZE = { width: 15, height: 18 } as const;

export const PERSON_AREA: TapArea = { halfWidth: 16, top: 44, bottom: 122, markBottom: 66 };
export const DOG_AREA: TapArea = { halfWidth: 18, top: 68, bottom: 122, markBottom: 82 };
/** 표시가 간판의 가게 이름을 가리지 않게 차양 앞에 띄운다 */
export const DOOR_AREA: TapArea = { halfWidth: 20, top: 40, bottom: 104, markBottom: 57 };
/** 다른 건물의 문. 옆에 앉은 이웃이나 간판과 겹치지 않게 좁다 */
export const ROOM_ENTRANCE_AREA: TapArea = { halfWidth: 14, top: 38, bottom: 104, markBottom: 40 };
/** 부탁하는 사람 없이 물건만 있는 일 */
export const THING_AREAS: Readonly<Partial<Record<ErrandId, TapArea>>> = {
  kitten: { halfWidth: 16, top: -10, bottom: 108, markBottom: 64 },
  run: { halfWidth: 20, top: 60, bottom: 124, markBottom: 92 },
  pot: { halfWidth: 16, top: 56, bottom: 116, markBottom: 78 },
  bench: { halfWidth: 22, top: 56, bottom: 112, markBottom: 80 },
  sign: { halfWidth: 20, top: 14, bottom: 72, markBottom: 36 },
  truck: { halfWidth: 44, top: 30, bottom: 112, markBottom: 48 },
};

// ── 건물 안의 자리 ──

export const ROOM_DOOR_AREA: TapArea = { halfWidth: 20, top: 16, bottom: 100, markBottom: 18 };
export const ROOM_GUEST_AREA: TapArea = { halfWidth: 15, top: 52, bottom: 114, markBottom: 56 };
/** 가게 문 옆의 입간판. 바로 옆의 문과 겹치지 않게 좁다 */
export const SHOP_SIGN_AREA: TapArea = { halfWidth: 13, top: 70, bottom: 118, markBottom: 72 };
/** 그림의 아래쪽 끝. 조리대와 찻상과 계산대가 그 앞을 가린다 */
export const ROOM_GUEST_BOTTOMS: Readonly<Record<RoomGuestId, number>> = {
  saemi: 104,
  'tea-grandpa': 102,
  auntie: 97,
  youth: 97,
};
