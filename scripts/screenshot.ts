// 개발 서버를 잠깐 띄우고 헤드리스 Chromium으로 게임 화면을 찍는다.
// 사람이 브라우저를 열지 않아도 화면 배치와 그림을 확인할 수 있게 하려는 용도.
//
//   npm run screenshot
//   npm run screenshot -- --out screenshots/phone.png --width 844 --height 390 --dpr 3
//   npm run screenshot -- --canvas      (검은 여백 없이 게임 화면만)
//   npm run screenshot -- --query seed=1 (손님과 주문을 고정)
//   npm run screenshot -- --device "iPhone 15 Pro landscape"  (휴대폰 화면 크기·터치 흉내)
//
// --steps로 누르고 기다리고 찍는 순서를 줄 수 있다. 좌표는 게임 좌표 (가로 640×360, 세로 360×640).
//   npm run screenshot -- --steps "click:320,180 wait:2000 shot:screenshots/game.png key:R"
// type:은 입력창에 글자를 넣는다. 단계를 빈칸으로 나누니 글자 속 빈칸은 %20으로 쓴다.
//
// --save로 진행 기록을 정해 두고 시작할 수 있다 (SaveData JSON). reload: 는 새로고침이다.
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, devices, type Locator, type Page } from 'playwright';
import { createServer } from 'vite';
import { SAVE_KEY } from '../src/config.ts';

const { values } = parseArgs({
  options: {
    out: { type: 'string', default: 'screenshots/latest.png' },
    width: { type: 'string', default: '1280' },
    height: { type: 'string', default: '720' },
    dpr: { type: 'string', default: '1' },
    wait: { type: 'string', default: '0' },
    canvas: { type: 'boolean', default: false },
    steps: { type: 'string', default: '' },
    query: { type: 'string', default: '' },
    device: { type: 'string', default: '' },
    save: { type: 'string', default: '' },
  },
});

const device = values.device ? devices[values.device] : undefined;
if (values.device && !device) throw new Error(`모르는 기기: ${values.device}`);

async function shoot(page: Page, canvas: Locator, path: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await (values.canvas ? canvas : page).screenshot({ path });
  console.log(path);
}

/** PreloadScene이 그림을 다 불러오면 캔버스에 표시를 남긴다. 그 뒤로 두 프레임이 지나면 첫 장면이 그려져 있다 */
async function waitForFirstScene(page: Page): Promise<void> {
  await page.locator('canvas[data-ready]').waitFor();
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
}

async function runStep(page: Page, canvas: Locator, step: string): Promise<void> {
  const [kind, arg = ''] = step.split(/:(.*)/s);
  switch (kind) {
    case 'click': {
      const [x = NaN, y = NaN] = arg.split(',').map(Number);
      const box = await canvas.boundingBox();
      if (!box || Number.isNaN(x) || Number.isNaN(y)) throw new Error(`누를 수 없다: ${step}`);
      // 캔버스의 width는 키우기 전의 게임 너비다. 화면 모양에 따라 달라진다
      const gameWidth = await canvas.evaluate((element: HTMLCanvasElement) => element.width);
      const scale = box.width / gameWidth;
      const point = [box.x + (x + 0.5) * scale, box.y + (y + 0.5) * scale] as const;
      // 휴대폰에서는 마우스가 아니라 터치 이벤트로 눌러야 실제 기기와 같은 입력 경로를 확인할 수 있다
      if (device?.hasTouch) await page.touchscreen.tap(...point);
      else await page.mouse.click(...point);
      return;
    }
    case 'wait':
      await page.waitForTimeout(Number(arg));
      return;
    case 'key':
      await page.keyboard.press(arg);
      return;
    case 'type':
      await page.keyboard.insertText(decodeURIComponent(arg));
      return;
    case 'reload':
      await page.reload();
      await waitForFirstScene(page);
      return;
    case 'shot':
      await shoot(page, canvas, arg);
      return;
    default:
      throw new Error(`모르는 단계: ${step}`);
  }
}

const server = await createServer({
  server: { host: '127.0.0.1', port: 5190 },
  logLevel: 'error',
});
await server.listen();
const url = server.resolvedUrls?.local[0];

const browser = await chromium.launch();
const errors: string[] = [];
try {
  if (!url) throw new Error('개발 서버 주소를 찾지 못했다');

  // 휴대폰 흉내는 Chromium으로 한다. 아이폰도 화면 크기·터치만 흉내 내고 Safari 엔진은 아니다
  const page = await browser.newPage(
    device ?? {
      viewport: { width: Number(values.width), height: Number(values.height) },
      deviceScaleFactor: Number(values.dpr),
    },
  );
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  if (values.save) {
    // 새로고침해도 다시 불린다. 그사이 게임이 저장한 기록을 덮어쓰지 않게 비어 있을 때만 넣는다
    await page.addInitScript(
      ({ key, save }) => {
        if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
      },
      { key: SAVE_KEY, save: values.save },
    );
  }

  await page.goto(values.query ? `${url}?${values.query}` : url);
  const canvas = page.locator('canvas');
  await waitForFirstScene(page);

  for (const step of values.steps.split(/\s+/).filter(Boolean)) {
    await runStep(page, canvas, step);
  }

  await page.waitForTimeout(Number(values.wait));
  await shoot(page, canvas, values.out);
} finally {
  await browser.close();
  await server.close();
}

if (errors.length > 0) {
  console.error(`브라우저 에러:\n${errors.join('\n')}`);
  process.exitCode = 1;
}
