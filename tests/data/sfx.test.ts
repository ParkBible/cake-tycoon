import { describe, expect, it } from 'vitest';
import { scheduleSfx, sfxDurationSec, type Sfx } from '../../src/audio/sfx';
import { ALLEY_TALK_SFX, NARRATOR_SFX, SFX, TALK_SFX } from '../../src/data/sfx';

/** 게임이 바쁠 때 소리가 겹쳐 뭉개지지 않는 길이 */
const MAX_SFX_SEC = 0.6;
/** 글자 소리는 다음 글자 소리와 겹치지 않게 훨씬 짧아야 한다 */
const MAX_TALK_SEC = 0.05;

const TALK_IDS = new Set<string | null>([
  ...Object.values(TALK_SFX),
  ...Object.values(ALLEY_TALK_SFX),
  NARRATOR_SFX,
]);
const ALL: readonly (readonly [string, Sfx])[] = Object.entries(SFX);

describe('SFX', () => {
  it.each(ALL)('%s 악보를 읽을 수 있고, 한 음이라도 울린다', (_id, sfx) => {
    let notes = 0;
    const count = () => void (notes += 1);
    scheduleSfx({ playTone: count, playDrum: count }, sfx, 0);
    expect(notes).toBeGreaterThan(0);
  });

  it.each(ALL)('%s 길이가 짧다', (id, sfx) => {
    const limitSec = TALK_IDS.has(id) ? MAX_TALK_SEC : MAX_SFX_SEC;
    expect(sfxDurationSec(sfx)).toBeLessThanOrEqual(limitSec);
  });
});
