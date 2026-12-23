import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SOUND_SETTINGS,
  MAX_SOUND_LEVEL,
  changeSoundLevel,
  isMuted,
  parseSoundSettings,
  serializeSoundSettings,
  soundGain,
} from '../../src/core/soundSettings';

describe('changeSoundLevel', () => {
  it('고른 쪽만 한 칸씩 바뀐다', () => {
    const settings = { music: 2, sfx: 3 };
    expect(changeSoundLevel(settings, 'music', 1)).toEqual({ music: 3, sfx: 3 });
    expect(changeSoundLevel(settings, 'sfx', -1)).toEqual({ music: 2, sfx: 2 });
  });

  it('0보다 작아지거나 가장 큰 칸을 넘지 않는다', () => {
    expect(changeSoundLevel({ music: 0, sfx: 3 }, 'music', -1).music).toBe(0);
    expect(changeSoundLevel({ music: 2, sfx: MAX_SOUND_LEVEL }, 'sfx', 1).sfx).toBe(
      MAX_SOUND_LEVEL,
    );
  });
});

describe('isMuted', () => {
  it('배경음과 효과음을 둘 다 껐을 때만 음소거로 본다', () => {
    expect(isMuted({ music: 0, sfx: 0 })).toBe(true);
    expect(isMuted({ music: 0, sfx: 1 })).toBe(false);
    expect(isMuted({ music: 1, sfx: 0 })).toBe(false);
  });
});

describe('soundGain', () => {
  it('0칸은 소리가 없고 가장 큰 칸은 원래 크기 그대로다', () => {
    expect(soundGain(0)).toBe(0);
    expect(soundGain(MAX_SOUND_LEVEL)).toBe(1);
  });

  it('칸이 오를수록 커진다', () => {
    const gains = Array.from({ length: MAX_SOUND_LEVEL + 1 }, (_, level) => soundGain(level));
    expect(gains).toEqual([...gains].sort((a, b) => a - b));
    expect(new Set(gains).size).toBe(gains.length);
  });
});

describe('parseSoundSettings', () => {
  it('저장한 크기를 그대로 읽는다', () => {
    const settings = { music: 0, sfx: 5 };
    expect(parseSoundSettings(serializeSoundSettings(settings))).toEqual(settings);
  });

  it('저장한 적이 없거나 읽을 수 없으면 기본 크기로 시작한다', () => {
    for (const text of [null, '', '{"music":', 'null', '[1,2]', '3']) {
      expect(parseSoundSettings(text)).toEqual(DEFAULT_SOUND_SETTINGS);
    }
  });

  it('이상한 값은 그 값만 기본으로 돌린다', () => {
    expect(parseSoundSettings('{"music":99,"sfx":1}')).toEqual({
      music: DEFAULT_SOUND_SETTINGS.music,
      sfx: 1,
    });
    expect(parseSoundSettings('{"music":2,"sfx":"크게"}')).toEqual({
      music: 2,
      sfx: DEFAULT_SOUND_SETTINGS.sfx,
    });
    expect(parseSoundSettings('{"music":-1,"sfx":1.5}')).toEqual(DEFAULT_SOUND_SETTINGS);
  });
});
