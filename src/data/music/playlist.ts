import type { Song } from '../../audio/notation';
import { SHOP_DAY, SHOP_DAY_TEMPOS } from './shopDay';

export interface Tempo {
  readonly label: string;
  readonly bpm: number;
}

export interface PlaylistEntry {
  readonly song: Song;
  /** 이 곡을 쓰는 템포들. 음악 듣기 화면과 소리 크기 점검이 모두 이 목록을 돈다 */
  readonly tempos: readonly Tempo[];
}

export const PLAYLIST: readonly PlaylistEntry[] = [{ song: SHOP_DAY, tempos: SHOP_DAY_TEMPOS }];
