import type { AlleyLine } from '../data/alley/script';
import { ALLEY_SPEAKER_NAMES } from '../data/alley/script';
import { ALLEY_TALK_SFX, NARRATOR_SFX, type SfxId } from '../data/sfx';
import type { TalkLine } from './Talk';
import { SPRITE_KEYS } from './sprites';

/** 골목 대본 한 줄을 대화창에 띄울 모습으로 바꾼다 */
export function alleyTalkLine(line: AlleyLine): TalkLine {
  return {
    name: line.speaker && ALLEY_SPEAKER_NAMES[line.speaker],
    standing: standingFor(line),
    text: line.text,
    voice: voiceFor(line),
  };
}

function standingFor(line: AlleyLine): string | null {
  switch (line.speaker) {
    case 'mingu':
      return SPRITE_KEYS.minguStanding('apron', line.mood);
    case 'saemi':
      return SPRITE_KEYS.saemiStanding(line.mood);
    // 단골과 동물은 화면에 있는 모습 그대로가 더 잘 보여서 큰 그림이 없다
    case null:
    case 'auntie':
    case 'youth':
    case 'bori':
    case 'kitten':
      return null;
    default:
      return SPRITE_KEYS.folkStanding(line.speaker, line.mood);
  }
}

/** 따로 소리가 나는 줄은 그 소리만 또렷이 들리게 비운다 */
function voiceFor({ speaker, sound }: AlleyLine): SfxId | null {
  if (sound) return null;
  return speaker === null ? NARRATOR_SFX : ALLEY_TALK_SFX[speaker];
}
