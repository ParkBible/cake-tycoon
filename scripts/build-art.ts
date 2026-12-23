// art/의 글자 격자 그림을 PNG로 만든다.
//   src/assets/generated/<이름>.png         게임이 쓰는 원래 크기
//   screenshots/art/<이름>@4x.png           확인용 4배 확대 (체크무늬 바탕)
//
//   npm run art
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SPRITES } from '../art/index.ts';
import { OUTLINE, PALETTE } from '../art/palette.ts';
import { RAMP_PALETTE } from '../art/ramps.ts';
import { rasterize, type Raster } from '../art/sprite.ts';
import { encodePng } from './png.ts';

const GAME_DIR = 'src/assets/generated';
const PREVIEW_DIR = 'screenshots/art';
const PREVIEW_SCALE = 4;
const CHECKER = { size: 4, light: [255, 255, 255], dark: [230, 222, 230] } as const;

/** 투명한 곳은 체크무늬로 채워서 그림 테두리가 잘 보이게 키운다 */
function preview(raster: Raster, scale: number): Raster {
  const width = raster.width * scale;
  const height = raster.height * scale;
  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const source = (Math.floor(y / scale) * raster.width + Math.floor(x / scale)) * 4;
      const target = (y * width + x) * 4;
      if ((raster.rgba[source + 3] ?? 0) > 0) {
        rgba.set(raster.rgba.subarray(source, source + 4), target);
      } else {
        const isDark = (Math.floor(x / CHECKER.size) + Math.floor(y / CHECKER.size)) % 2 === 1;
        rgba.set([...(isDark ? CHECKER.dark : CHECKER.light), 255], target);
      }
    }
  }
  return { width, height, rgba };
}

// 게임은 폴더에 있는 그림을 전부 불러오므로, 지운 그림이 남아 있지 않게 비우고 다시 만든다
for (const dir of [GAME_DIR, PREVIEW_DIR]) {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
}

for (const sprite of SPRITES) {
  const raster = rasterize(sprite, { ...PALETTE, ...RAMP_PALETTE }, OUTLINE);
  const big = preview(raster, PREVIEW_SCALE);
  await writeFile(
    join(GAME_DIR, `${sprite.name}.png`),
    encodePng(raster.width, raster.height, raster.rgba),
  );
  await writeFile(
    join(PREVIEW_DIR, `${sprite.name}@4x.png`),
    encodePng(big.width, big.height, big.rgba),
  );
  console.log(`${sprite.name}: ${raster.width}×${raster.height}`);
}
