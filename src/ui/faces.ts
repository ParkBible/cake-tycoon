import { BACKDROP_OUTFITS, type BackdropId, type Voice } from '../data/story';
import { SPRITE_KEYS } from './sprites';

/** 이야기 대사 옆에 띄울 얼굴 그림 이름. 해설이거나 누구인지 숨긴 사람이면 null */
export function faceOf(voice: Voice, backdrop: BackdropId): string | null {
  const outfits = BACKDROP_OUTFITS[backdrop];
  switch (voice.speaker) {
    case 'mingu':
      return SPRITE_KEYS.minguFace(outfits.mingu, voice.mood);
    case 'saemi':
      return SPRITE_KEYS.saemiFace(voice.mood);
    case 'daon':
      return SPRITE_KEYS.daonFace(outfits.daon, voice.mood);
    default:
      return null;
  }
}
