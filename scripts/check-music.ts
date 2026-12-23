// 재생 목록의 곡을 헤드리스 Chromium 안에서 두 바퀴 미리 그려 보고 소리 크기를 잰다.
// 깨지는지, 거의 안 들리는지, 끝에서 처음으로 넘어가는 이음새에서 끊기는지만 본다.
// 듣기 좋은지는 사람이 듣고 판단한다.
//
//   npm run check:music
import { chromium } from 'playwright';
import { createServer } from 'vite';

const LIMITS = {
  maxPeak: 0.98,
  minPeak: 0.1,
  minRms: 0.02,
  /** 이음새 크기가 평소 크기의 이 비율보다 작으면 끊긴다고 본다 */
  minSeamRatio: 0.5,
} as const;

interface Levels {
  readonly label: string;
  readonly loopSec: number;
  readonly peak: number;
  readonly rms: number;
  readonly seamRms: number;
}

function isLevels(value: unknown): value is Levels {
  if (typeof value !== 'object' || value === null) return false;
  if (!('label' in value && 'loopSec' in value && 'peak' in value)) return false;
  if (!('rms' in value && 'seamRms' in value)) return false;
  const { label, loopSec, peak, rms, seamRms } = value;
  return (
    typeof label === 'string' &&
    [loopSec, peak, rms, seamRms].every((number) => typeof number === 'number')
  );
}

function problemsOf({ peak, rms, seamRms }: Levels): string[] {
  const problems = [];
  if (peak >= LIMITS.maxPeak) problems.push('깨짐');
  if (peak <= LIMITS.minPeak || rms <= LIMITS.minRms) problems.push('너무 작음');
  if (seamRms < rms * LIMITS.minSeamRatio) problems.push('이음새 끊김');
  return problems;
}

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
  const results: unknown = await page.evaluate(
    `import('/src/audio/measure.ts').then((module) => module.measurePlaylist())`,
  );
  if (!Array.isArray(results) || !results.every(isLevels)) {
    throw new Error('잰 결과 모양이 이상하다');
  }

  for (const levels of results) {
    const problems = problemsOf(levels);
    failed ||= problems.length > 0;
    const numbers = [
      `${levels.loopSec.toFixed(1)}초`,
      `최대 ${levels.peak.toFixed(3)}`,
      `평균 ${levels.rms.toFixed(3)}`,
      `이음새 ${levels.seamRms.toFixed(3)}`,
    ].join(', ');
    console.log(`${problems.length ? '✗' : '✓'} ${levels.label}: ${numbers} ${problems.join(' ')}`);
  }
} finally {
  await browser.close();
  await server.close();
}

if (failed) process.exitCode = 1;
