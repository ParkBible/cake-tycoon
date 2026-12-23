import { isCount, isRecord, parseJson } from './validate';

/** 소리 크기는 0(끔)부터 이만큼까지 한 칸씩 고른다 */
export const MAX_SOUND_LEVEL = 5;

/** 배경음과 효과음 크기. 칸 수(0~MAX_SOUND_LEVEL)로 적는다 */
export interface SoundSettings {
  readonly music: number;
  readonly sfx: number;
}
export type SoundChannel = keyof SoundSettings;

/** 더 키울 자리를 한 칸 남겨 둔다 */
export const DEFAULT_SOUND_SETTINGS: SoundSettings = { music: 4, sfx: 4 };

/** steps칸 키우거나(양수) 줄인다(음수). 끝에 닿으면 거기서 멈춘다 */
export function changeSoundLevel(
  settings: SoundSettings,
  channel: SoundChannel,
  steps: number,
): SoundSettings {
  const level = Math.min(MAX_SOUND_LEVEL, Math.max(0, settings[channel] + steps));
  return { ...settings, [channel]: level };
}

export function isMuted({ music, sfx }: SoundSettings): boolean {
  return music === 0 && sfx === 0;
}

/**
 * 칸 수를 소리에 곱할 값(0~1)으로 바꾼다.
 * 귀는 큰 소리의 차이를 잘 못 느껴서, 곧이곧대로 나누면 위쪽 칸은 다 비슷하게 들린다. 그래서 제곱한다
 */
export function soundGain(level: number): number {
  return (level / MAX_SOUND_LEVEL) ** 2;
}

export function serializeSoundSettings(settings: SoundSettings): string {
  return JSON.stringify(settings);
}

/** 깨졌거나 없는 값은 그 값만 기본으로 돌린다. 소리 크기 때문에 게임이 멈출 일은 없어야 한다 */
export function parseSoundSettings(text: string | null): SoundSettings {
  const saved = parseJson(text);
  if (!isRecord(saved)) return DEFAULT_SOUND_SETTINGS;
  return {
    music: isSoundLevel(saved.music) ? saved.music : DEFAULT_SOUND_SETTINGS.music,
    sfx: isSoundLevel(saved.sfx) ? saved.sfx : DEFAULT_SOUND_SETTINGS.sfx,
  };
}

function isSoundLevel(value: unknown): value is number {
  return isCount(value) && value <= MAX_SOUND_LEVEL;
}
