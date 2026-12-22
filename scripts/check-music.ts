// 곡을 헤드리스 Chromium 안에서 미리 그려 보고 소리 크기를 잰다.
// 깨지는지(최대 크기 ≥ 1), 거의 안 들리는지(평균 크기가 너무 작음)만 본다. 듣기 좋은지는 사람이 듣고 판단한다.
//
//   npm run check:music
import { chromium } from 'playwright';
import { createServer } from 'vite';

const LIMITS = { maxPeak: 0.98, minPeak: 0.1, minRms: 0.02 } as const;

const server = await createServer({ server: { host: '127.0.0.1', port: 5191 }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls?.local[0];
const browser = await chromium.launch();

let failed = false;
try {
  if (!url) throw new Error('개발 서버 주소를 찾지 못했다');
  const page = await browser.newPage();
  await page.goto(url);
  // Vite 개발 서버가 TS를 바로 바꿔 주므로 브라우저에서 모듈을 그대로 불러올 수 있다
  const results: unknown = await page.evaluate(`(async () => {
    const { measureSong } = await import('/src/audio/measure.ts');
    const { SHOP_DAY, SHOP_DAY_RUSH_BPM } = await import('/src/data/music/shopDay.ts');
    return [
      { label: SHOP_DAY.name + ' (기본 ' + SHOP_DAY.bpm + ')', ...(await measureSong(SHOP_DAY)) },
      { label: SHOP_DAY.name + ' (마감 임박 ' + SHOP_DAY_RUSH_BPM + ')', ...(await measureSong(SHOP_DAY, SHOP_DAY_RUSH_BPM)) },
    ];
  })()`);

  if (!Array.isArray(results)) throw new Error('결과를 받지 못했다');
  for (const result of results) {
    if (typeof result !== 'object' || result === null) throw new Error('결과 모양이 이상하다');
    const { label, seconds, peak, rms } = result;
    const ok =
      typeof peak === 'number' &&
      typeof rms === 'number' &&
      peak < LIMITS.maxPeak &&
      peak > LIMITS.minPeak &&
      rms > LIMITS.minRms;
    failed ||= !ok;
    console.log(
      `${ok ? '✓' : '✗'} ${String(label)}: ${Number(seconds).toFixed(1)}초, 최대 ${Number(peak).toFixed(3)}, 평균 ${Number(rms).toFixed(3)}`,
    );
  }
} finally {
  await browser.close();
  await server.close();
}

if (failed) {
  console.error(`기준: 최대 ${LIMITS.minPeak}~${LIMITS.maxPeak}, 평균 ${LIMITS.minRms} 이상`);
  process.exitCode = 1;
}
