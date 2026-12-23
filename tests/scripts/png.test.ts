import { crc32, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { encodePng } from '../../scripts/png.ts';

/** PNG를 덩어리(chunk)별로 나눈다. CRC가 틀리면 에러를 낸다 */
function readChunks(png: Buffer): { type: string; data: Buffer }[] {
  const chunks = [];
  let offset = 8;
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);
    const crc = png.readUInt32BE(offset + 8 + length);
    if (crc !== crc32(png.subarray(offset + 4, offset + 8 + length))) {
      throw new Error(`${type} CRC가 틀렸다`);
    }
    chunks.push({ type, data });
    offset += 12 + length;
  }
  return chunks;
}

describe('encodePng', () => {
  const rgba = Uint8Array.from([255, 0, 0, 255, 0, 0, 0, 0]);

  it('PNG 서명과 IHDR·IDAT·IEND 덩어리를 올바른 CRC로 쓴다', () => {
    const png = encodePng(2, 1, rgba);
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(readChunks(png).map((chunk) => chunk.type)).toEqual(['IHDR', 'IDAT', 'IEND']);
  });

  it('IHDR에 크기와 RGBA 8비트를 적는다', () => {
    const header = readChunks(encodePng(2, 1, rgba))[0]?.data;
    expect(header?.readUInt32BE(0)).toBe(2);
    expect(header?.readUInt32BE(4)).toBe(1);
    expect([header?.[8], header?.[9]]).toEqual([8, 6]);
  });

  it('줄마다 필터 0을 붙인 픽셀을 압축해 넣는다', () => {
    const data = readChunks(encodePng(2, 1, rgba))[1]?.data ?? Buffer.alloc(0);
    expect([...inflateSync(data)]).toEqual([0, ...rgba]);
  });

  it('픽셀 수가 크기와 맞지 않으면 에러를 낸다', () => {
    expect(() => encodePng(3, 1, rgba)).toThrow();
  });
});
