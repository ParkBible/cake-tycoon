import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { BackdropId, PersonId, StoryCut } from '../../data/story';
import { centeredRowLeft, type Rect } from '../../ui/rect';
import { SAEMI_HAIR_COLOR } from '../../ui/saemiFace';
import { CROWN_PIXELS, HEART_PIXELS, drawPanel, drawPixelPattern, fillRect } from '../../ui/shapes';
import { SKIN_COLOR } from '../../ui/theme';

// 이야기 장면 임시 그림. 네모와 색만으로 어디이고 누가 있는지만 알 수 있게 그린다.
// M5에서 배경 그림과 캐릭터 그림으로 바꾼다.

type Graphics = Phaser.GameObjects.Graphics;

/** 사람이 서는 바닥 선. 아래는 대화창이 덮는다 */
const FLOOR_Y = 212;
const PERSON_SPACING = 120;
const HEAD_SIZE = 32;
const HAIR_HEIGHT = 12;
/** 옆머리가 얼굴 옆으로 내려오는 폭 */
const HAIR_SIDE = 4;

interface PersonShape {
  readonly bodyWidth: number;
  readonly bodyHeight: number;
  readonly hair: number;
  /** 머리카락이 내려오는 길이. 짧은 머리는 0 */
  readonly hairLength: number;
}

const PEOPLE: Record<PersonId, PersonShape> = {
  mingu: { bodyWidth: 60, bodyHeight: 84, hair: 0x2c2430, hairLength: 0 },
  saemi: { bodyWidth: 40, bodyHeight: 72, hair: SAEMI_HAIR_COLOR, hairLength: 28 },
  daon: { bodyWidth: 30, bodyHeight: 40, hair: 0x5a3a2c, hairLength: 18 },
};

interface Place {
  readonly wall: number;
  readonly floor: number;
  /** 장소마다 옷이 다르다: 선수복, 환자복, 앞치마, 평상복 */
  readonly clothes: Record<PersonId, number>;
  readonly drawProps: (g: Graphics) => void;
}

const PATIENT_GOWN = 0xb8dcd8;
const APRON = 0xf490b0;
const SAEMI_BLOUSE = 0xfff0c8;
const YELLOW_DRESS = 0xffd84a;
const SHOP_CLOTHES = { mingu: APRON, saemi: SAEMI_BLOUSE, daon: YELLOW_DRESS } as const;

const PLACES: Record<BackdropId, Place> = {
  arena: {
    wall: 0x2a2038,
    floor: 0xd8d0c0,
    clothes: { ...SHOP_CLOTHES, mingu: 0xc8283c },
    drawProps: drawRingRopes,
  },
  ward: {
    wall: 0xe4f0ee,
    floor: 0xc4d4d0,
    clothes: { mingu: PATIENT_GOWN, saemi: SAEMI_BLOUSE, daon: PATIENT_GOWN },
    drawProps: (g) => {
      drawWindow(g, 0xa8d8f4);
      drawBeds(g);
    },
  },
  'shop-front': {
    wall: 0xa8d8f4,
    floor: 0xd8c8b8,
    clothes: SHOP_CLOTHES,
    drawProps: drawShopFront,
  },
  shop: {
    wall: 0xffd9e8,
    floor: 0xe8b8a0,
    clothes: SHOP_CLOTHES,
    drawProps: (g) => {
      drawWindow(g, 0xffc890);
      drawHearts(g, 0xf490b0);
    },
  },
  'rainy-night': {
    // 색이 빠진 것처럼 보이게 가게 색을 전부 회색 쪽으로 옮겼다
    wall: 0x6c6874,
    floor: 0x504c58,
    clothes: { mingu: 0x8c8490, saemi: 0xa8a4a8, daon: 0xa8a4a8 },
    drawProps: (g) => {
      drawWindow(g, 0x2c3040);
      drawRain(g);
      drawHearts(g, 0x807a88);
    },
  },
  'warm-night': {
    wall: 0xffd0dc,
    floor: 0xe8b8a0,
    clothes: SHOP_CLOTHES,
    drawProps: (g) => {
      drawWindow(g, 0x3a4878);
      drawHearts(g, 0xf06a94);
    },
  },
};

const WINDOW = { left: 72, top: 40, width: 112, height: 80, frame: 4 } as const;
/** 창에 맺힌 빗줄기. 자리는 창 왼쪽 위에서 잰다 */
const RAIN = {
  drops: [
    { x: 12, y: 14 },
    { x: 26, y: 44 },
    { x: 40, y: 20 },
    { x: 66, y: 34 },
    { x: 80, y: 10 },
    { x: 94, y: 48 },
  ],
  width: 2,
  height: 16,
} as const;
/** 케이크를 올려 두는 창가 탁자 */
const TABLE = { left: 88, top: 160, width: 80, topHeight: 6, legWidth: 8 } as const;

const LEMON_CAKE_PIXELS = {
  crust: ['XXXXXXXXXX', 'X........X', '..........', '..........', '..........'],
  crumb: ['..........', '.XXXXXXXX.', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX'],
} as const;
const LEMON_CAKE = { crust: 0xd89838, crumb: 0xffe88a, pixelSize: 3 } as const;

const HEARTS = { lefts: [320, 416, 512], top: 28, pixelSize: 3 } as const;

const BEDS = { lefts: [400, 524], top: 168, width: 104, sheetHeight: 28, frameHeight: 8 } as const;
/** 베개는 침대 오른쪽 끝에, 이불보다 조금 높게 놓는다 */
const PILLOW = { width: 24, height: 16, rise: 12 } as const;

const ROPES = { tops: [120, 146, 172], height: 4 } as const;
const RING_POSTS = { lefts: [72, 556], top: 104, width: 12 } as const;

const SHOP_FRONT = { left: 160, top: 28, width: 320 } as const;
const AWNING = { top: 68, height: 20, stripeWidth: 32 } as const;
const SIGN_CROWN = { top: 12, pixelSize: 4 } as const;
/**
 * 가게 이름을 적는 간판. 24px 글자로 한글 8자나 영문 16자가 들어간다.
 * W만 이어 쓴 것처럼 넓은 글자뿐인 이름은 끝이 잘린다.
 * 휴대폰 키보드가 화면 아래 절반을 가려도 보이게 위쪽에 둔다
 */
export const SIGN_BOARD: Rect = { left: 176, top: 34, width: 288, height: 30 };

/** 장면을 처음부터 다시 그린다 */
export function drawStage(g: Graphics, { backdrop, cast, hasCake }: Omit<StoryCut, 'lines'>): void {
  const place = PLACES[backdrop];
  g.clear();
  fillRect(g, { left: 0, top: 0, width: GAME_WIDTH, height: FLOOR_Y }, place.wall);
  fillRect(
    g,
    { left: 0, top: FLOOR_Y, width: GAME_WIDTH, height: GAME_HEIGHT - FLOOR_Y },
    place.floor,
  );
  place.drawProps(g);
  if (hasCake) drawCakeTable(g);

  const firstCenterX = centeredRowLeft(GAME_WIDTH / 2, cast.length, 0, PERSON_SPACING);
  cast.forEach((person, index) =>
    drawPerson(g, person, firstCenterX + index * PERSON_SPACING, place.clothes[person]),
  );
}

function drawPerson(g: Graphics, person: PersonId, centerX: number, clothes: number): void {
  const { bodyWidth, bodyHeight, hair, hairLength } = PEOPLE[person];
  const bodyTop = FLOOR_Y - bodyHeight;
  const headLeft = centerX - HEAD_SIZE / 2;
  const headTop = bodyTop - HEAD_SIZE;
  fillRect(
    g,
    { left: centerX - bodyWidth / 2, top: bodyTop, width: bodyWidth, height: bodyHeight },
    clothes,
  );
  if (hairLength > 0) {
    fillRect(
      g,
      {
        left: headLeft - HAIR_SIDE,
        top: headTop,
        width: HEAD_SIZE + HAIR_SIDE * 2,
        height: HAIR_HEIGHT + hairLength,
      },
      hair,
    );
  }
  fillRect(g, { left: headLeft, top: headTop, width: HEAD_SIZE, height: HEAD_SIZE }, SKIN_COLOR);
  fillRect(g, { left: headLeft, top: headTop, width: HEAD_SIZE, height: HAIR_HEIGHT }, hair);
}

function drawCakeTable(g: Graphics): void {
  const { left, top, width, topHeight, legWidth } = TABLE;
  fillRect(g, { left, top, width, height: topHeight }, 0xffffff);
  fillRect(
    g,
    {
      left: left + (width - legWidth) / 2,
      top: top + topHeight,
      width: legWidth,
      height: FLOOR_Y - top - topHeight,
    },
    0xd8c8d0,
  );
  const { crust, crumb, pixelSize } = LEMON_CAKE;
  const cakeLeft = left + (width - LEMON_CAKE_PIXELS.crust[0].length * pixelSize) / 2;
  const cakeTop = top - LEMON_CAKE_PIXELS.crust.length * pixelSize;
  drawPixelPattern(g, LEMON_CAKE_PIXELS.crumb, cakeLeft, cakeTop, crumb, pixelSize);
  drawPixelPattern(g, LEMON_CAKE_PIXELS.crust, cakeLeft, cakeTop, crust, pixelSize);
}

function drawWindow(g: Graphics, sky: number): void {
  const { left, top, width, height, frame } = WINDOW;
  fillRect(g, { left, top, width, height }, 0xffffff);
  fillRect(
    g,
    {
      left: left + frame,
      top: top + frame,
      width: width - frame * 2,
      height: height - frame * 2,
    },
    sky,
  );
  fillRect(g, { left: left + (width - frame) / 2, top, width: frame, height }, 0xffffff);
}

/** 움직이는 비는 M6 연출에서 넣는다 */
function drawRain(g: Graphics): void {
  const { drops, width, height } = RAIN;
  for (const { x, y } of drops) {
    fillRect(g, { left: WINDOW.left + x, top: WINDOW.top + y, width, height }, 0x8c98b0);
  }
}

function drawHearts(g: Graphics, color: number): void {
  for (const left of HEARTS.lefts) {
    drawPixelPattern(g, HEART_PIXELS, left, HEARTS.top, color, HEARTS.pixelSize);
  }
}

function drawBeds(g: Graphics): void {
  const { lefts, top, width, sheetHeight, frameHeight } = BEDS;
  for (const left of lefts) {
    fillRect(g, { left, top, width, height: sheetHeight }, 0xffffff);
    fillRect(g, { left, top: top + sheetHeight, width, height: frameHeight }, 0x9ab0ac);
    fillRect(
      g,
      {
        left: left + width - PILLOW.width,
        top: top - PILLOW.rise,
        width: PILLOW.width,
        height: PILLOW.height,
      },
      0xd8e8f4,
    );
  }
}

function drawRingRopes(g: Graphics): void {
  for (const top of ROPES.tops) {
    fillRect(g, { left: 0, top, width: GAME_WIDTH, height: ROPES.height }, 0xc8283c);
  }
  const { lefts, top, width } = RING_POSTS;
  for (const left of lefts) {
    fillRect(g, { left, top, width, height: FLOOR_Y - top }, 0xe8e0d0);
  }
}

function drawShopFront(g: Graphics): void {
  const { left: shopLeft, top, width } = SHOP_FRONT;
  fillRect(g, { left: shopLeft, top, width, height: FLOOR_Y - top }, 0xffd9e8);
  const stripe = { top: AWNING.top, width: AWNING.stripeWidth, height: AWNING.height };
  for (let left = shopLeft; left < shopLeft + width; left += stripe.width * 2) {
    fillRect(g, { ...stripe, left }, 0xf06a94);
    fillRect(g, { ...stripe, left: left + stripe.width }, 0xffffff);
  }
  const crownWidth = CROWN_PIXELS[0].length * SIGN_CROWN.pixelSize;
  const crownLeft = Math.round((GAME_WIDTH - crownWidth) / 2);
  drawPixelPattern(g, CROWN_PIXELS, crownLeft, SIGN_CROWN.top, 0xffc845, SIGN_CROWN.pixelSize);
  drawPanel(g, SIGN_BOARD, true);
}
