import { PixelCanvas } from '../canvas.ts';
import { mirrorRows, recolor, type SpriteSource } from '../sprite.ts';

// 작업대와 오븐 자리에 놓이는 것들. 가게가 공주풍이라 쇠로 된 것에도 분홍과 하트를 넣었다

const HEART = ['.QQ.QQ.', 'QQQQQQQ', 'QQQQQQQ', '.QQQQQ.', '..QQQ..', '...Q...'];
const KNOB = ['.pp.', 'pPPp', 'pPPp', '.pp.'];

const OVEN = { width: 88, height: 84 } as const;

/** 창 안의 시트와 진행 막대는 게임이 그 위에 그린다. 자리를 옮기면 src/scenes/game/OvenView.ts도 같이 옮긴다 */
function drawOvenBody(windowRows: (canvas: PixelCanvas) => void): string[] {
  const { width, height } = OVEN;
  const canvas = new PixelCanvas(width, height)
    // 몸통. 아래와 오른쪽이 그늘지게 두 번 겹쳐 그린다
    .roundRect(1, 1, width - 2, height - 2, 'p', 2)
    .roundRect(1, 1, width - 4, height - 5, 'P', 2)
    // 손잡이가 있는 위쪽 판
    .roundRect(1, 1, width - 2, 12, 'C', 2)
    .rect(1, 11, width - 2, 1, 'c')
    .rect(1, 12, width - 2, 1, 'p')
    .stamp(KNOB, 8, 4)
    .stamp(KNOB, 16, 4)
    .stamp(KNOB, 68, 4)
    .stamp(KNOB, 76, 4)
    .stamp(HEART, 40, 3)
    // 문틀과 창
    .roundRect(8, 17, 72, 46, 'p', 2)
    .roundRect(10, 19, 68, 42, 'C', 1)
    .rect(12, 21, 64, 38, 'H');
  windowRows(canvas);
  return (
    canvas
      // 쇠 선반
      .rect(12, 54, 64, 1, 'a')
      .rect(12, 55, 64, 1, 'G')
      // 진행 막대 자리
      .roundRect(8, 67, 72, 10, 'C', 1)
      .toRows()
  );
}

const OVEN_OFF_ROWS = drawOvenBody((canvas) => {
  // 유리에 비친 빛
  for (let i = 0; i < 8; i++) canvas.rect(60 + i, 30 - i, 3, 1, 'G');
});
const OVEN_ON_ROWS = drawOvenBody((canvas) => {
  canvas.rect(12, 21, 64, 38, 'Y');
  // 위아래로 달아오른 열선
  for (let x = 16; x < 72; x += 8) canvas.rect(x, 23, 6, 2, 'Q').rect(x, 25, 6, 1, 'q');
  for (let x = 16; x < 72; x += 8) canvas.rect(x, 57, 6, 1, 'Q');
});

const TRASH_ROWS = mirrorRows([
  '................',
  '............AAAA',
  '...........AA...',
  '....AAAAAAAAAAAA',
  '..AAAAAAAAAAAAAA',
  '..aaaaaaaaaaaaaa',
  '................',
  '...PPPPPPPPPPPPP',
  '...PPPPPPPPPPPPP',
  '...pPPPPPPPPPPPP',
  '...pPPPPPPPPPPPP',
  '...pPPPPPPPPPPPP',
  '...pPPPPPPPPPCCP',
  '...pPPPPPPPPCCCC',
  '...pPPPPPPPPCCCC',
  '...pPPPPPPPPCCCC',
  '...ppPPPPPPPPCCC',
  '....pPPPPPPPPPCC',
  '....pPPPPPPPPPPC',
  '....pPPPPPPPPPPP',
  '....pPPPPPPPPPPP',
  '....pPPPPPPPPPPP',
  '....pPPPPPPPPPPP',
  '....ppPPPPPPPPPP',
  '.....pPPPPPPPPPP',
  '.....pPPPPPPPPPP',
  '.....pPPPPPPPPPP',
  '.....pPPPPPPPPPP',
  '.....ppPPPPPPPPP',
  '.....ppppppppppp',
  '....aaaaaaaaaaaa',
  '....aaaaaaaaaaaa',
  '................',
]);

const CAKE_STAND_ROWS = mirrorRows([
  '..........................',
  '..CCCCCCCCCCCCCCCCCCCCCCCC',
  '.CCCCCCCCCCCCCCCCCCCCCCCCC',
  '.cPcPcPcPcPcPcPcPcPcPcPcPc',
  '......................cccc',
  '.......................cCC',
  '.......................cCC',
  '......................cCCC',
  '...................cccCCCC',
  '.................ccccccccc',
  '..........................',
]);

export const OVEN_SPRITES: readonly SpriteSource[] = [
  { name: 'oven-off', outline: true, rows: OVEN_OFF_ROWS },
  { name: 'oven-on', outline: true, rows: OVEN_ON_ROWS },
  // 타기 직전에 깜빡일 때 쓰는 붉은 오븐
  { name: 'oven-warning', outline: true, rows: recolor(OVEN_ON_ROWS, { P: 'Q', p: 'q', C: 'P' }) },
];

export const TRASH: SpriteSource = { name: 'trash', outline: true, rows: TRASH_ROWS };

/** 접시. 케이크 가게답게 다리 달린 케이크 스탠드로 그렸다 */
export const CAKE_STAND: SpriteSource = {
  name: 'cake-stand',
  outline: true,
  rows: CAKE_STAND_ROWS,
};
