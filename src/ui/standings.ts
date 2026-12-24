import { BACKDROP_OUTFITS, type BackdropId, type Voice } from '../data/story';
import { SPRITE_KEYS } from './sprites';

/** 이야기 말할 때 띄울 큰 그림 이름. 해설이거나 누구인지 숨긴 사람이면 null */
export function standingOf(voice: Voice, backdrop: BackdropId): string | null {
  const outfits = BACKDROP_OUTFITS[backdrop];
  switch (voice.speaker) {
    case 'mingu':
      return SPRITE_KEYS.minguStanding(outfits.mingu, voice.mood);
    case 'saemi':
      return SPRITE_KEYS.saemiStanding(voice.mood);
    case 'daon':
      return SPRITE_KEYS.daonStanding(outfits.daon, voice.mood);
    case null:
    case 'stranger':
      return null;
    default:
      return SPRITE_KEYS.folkStanding(voice.speaker, voice.mood);
  }
}
