// 재생 목록의 곡을 헤드리스 Chromium 안에서 한 바퀴 조금 넘게 미리 그려 보고 소리 크기를 잰다.
// 깨지는지, 거의 안 들리는지, 귀를 찌르는지, 끝에서 처음으로 넘어가는 이음새에서 끊기는지만 본다.
// 효과음은 너무 작지 않은지, 가장 큰 곡의 가장 큰 순간에 겹쳐도 깨지지 않는지 본다.
// 듣기 좋은지는 사람이 듣고 판단한다.
//
//   npm run check:music
import { chromium } from 'playwright';
import { createServer } from 'vite';
import type { SfxLevels, SongLevels } from '../src/audio/levels.ts';

const LIMITS = {
  maxPeak: 0.98,
  minPeak: 0.1,
  minRms: 0.02,
  /** 이음새 크기가 평소 크기의 이 비율보다 작으면 끊긴다고 본다 */
  minSeamRatio: 0.5,
  /** "귀를 찌른다"는 말을 들은 처음 곡들은 0.030~0.045, "아직 좀 따갑다"는 말을 들은 다음 곡들은 0.022~0.034였다 */
  maxShrillRms: 0.0215,
  minSfxPeak: 0.03,
} as const;

function isSfxLevels(value: unknown): value is SfxLevels {
  if (typeof value !== 'object' || value === null) return false;
  if (!('label' in value && 'peak' in value)) return false;
  return typeof value.label === 'string' && typeof value.peak === 'number';
}

function isSongLevels(value: unknown): value is SongLevels {
  if (!isSfxLevels(value)) return false;
  if (!('loopSec' in value && 'rms' in value && 'seamRms' in value && 'shrillRms' in value)) {
    return false;
  }
  return [value.loopSec, value.rms, value.seamRms, value.shrillRms].every(
    (number) => typeof number === 'number',
  );
}

function problemsOf({ peak, rms, seamRms, shrillRms }: SongLevels): string[] {
  const problems = [];
  if (peak >= LIMITS.maxPeak) problems.push('깨짐');
  if (peak <= LIMITS.minPeak || rms <= LIMITS.minRms) problems.push('너무 작음');
  if (seamRms < rms * LIMITS.minSeamRatio) problems.push('이음새 끊김');
  if (shrillRms > LIMITS.maxShrillRms) problems.push('귀를 찌름');
  return problems;
}

/** 곡과 효과음이 각각 가장 큰 순간에 겹쳤을 때도 깨지지 않아야 한다 */
function sfxProblemsOf({ peak }: SfxLevels, loudestSongPeak: number): string[] {
  const problems = [];
  if (peak + loudestSongPeak >= LIMITS.maxPeak) problems.push('곡과 겹치면 깨짐');
  if (peak <= LIMITS.minSfxPeak) problems.push('너무 작음');
  return problems;
}

/** 문제가 있으면 true */
function report(label: string, numbers: string, problems: readonly string[]): boolean {
  console.log(`${problems.length ? '✗' : '✓'} ${label}: ${numbers} ${problems.join(' ')}`);
  return problems.length > 0;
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
  const measure = async <T>(name: string, isLevels: (value: unknown) => value is T) => {
    const results: unknown = await page.evaluate(
      `import('/src/audio/measure.ts').then((module) => module.${name}())`,
    );
    if (Array.isArray(results) && results.every(isLevels)) return results;
    throw new Error(`${name}: 잰 결과 모양이 이상하다`);
  };

  const songs = await measure('measurePlaylist', isSongLevels);
  for (const song of songs) {
    const numbers = [
      `${song.loopSec.toFixed(1)}초`,
      `최대 ${song.peak.toFixed(3)}`,
      `평균 ${song.rms.toFixed(3)}`,
      `이음새 ${song.seamRms.toFixed(3)}`,
      `높은 소리 ${song.shrillRms.toFixed(4)}`,
    ].join(', ');
    if (report(song.label, numbers, problemsOf(song))) failed = true;
  }

  const loudestSongPeak = Math.max(...songs.map((song) => song.peak));
  for (const sfx of await measure('measureAllSfx', isSfxLevels)) {
    const problems = sfxProblemsOf(sfx, loudestSongPeak);
    if (report(`효과음 ${sfx.label}`, `최대 ${sfx.peak.toFixed(3)}`, problems)) failed = true;
  }
} finally {
  await browser.close();
  await server.close();
}

if (failed) process.exitCode = 1;
