// 개발 서버를 잠깐 띄우고 헤드리스 Chromium으로 게임 화면을 찍는다.
// 사람이 브라우저를 열지 않아도 화면 배치와 그림을 확인할 수 있게 하려는 용도.
//
//   npm run screenshot
//   npm run screenshot -- --out screenshots/phone.png --width 844 --height 390 --dpr 3
//   npm run screenshot -- --canvas      (검은 여백 없이 게임 화면만)
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const { values } = parseArgs({
  options: {
    out: { type: 'string', default: 'screenshots/latest.png' },
    width: { type: 'string', default: '1280' },
    height: { type: 'string', default: '720' },
    dpr: { type: 'string', default: '1' },
    wait: { type: 'string', default: '0' },
    canvas: { type: 'boolean', default: false },
  },
});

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

  const page = await browser.newPage({
    viewport: { width: Number(values.width), height: Number(values.height) },
    deviceScaleFactor: Number(values.dpr),
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto(url);
  // 캔버스는 폰트를 다 받은 뒤에 만들어지므로, 캔버스가 생기고 두 프레임이 지나면 첫 장면이 그려져 있다
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await page.waitForTimeout(Number(values.wait));

  await mkdir(dirname(values.out), { recursive: true });
  await (values.canvas ? canvas : page).screenshot({ path: values.out });
  console.log(values.out);
} finally {
  await browser.close();
  await server.close();
}

if (errors.length > 0) {
  console.error(`브라우저 에러:\n${errors.join('\n')}`);
  process.exitCode = 1;
}
