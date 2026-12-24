import type { Song } from '../../audio/notation';
import { LEMON_CAKE } from './lemonCake';
import { LONELY } from './lonely';
import { MENU } from './menu';
import { REUNION } from './reunion';
import { SHOP_DAY, SHOP_DAY_TEMPOS } from './shopDay';
import { SMILE } from './smile';
import { TITLE } from './title';

export interface Tempo {
  readonly label: string;
  readonly bpm: number;
}

export interface PlaylistEntry {
  readonly song: Song;
  /** 이 곡을 쓰는 템포들. 음악 듣기 화면과 소리 크기 점검이 모두 이 목록을 돈다 */
  readonly tempos: readonly Tempo[];
}

const atOwnTempo = (song: Song): PlaylistEntry => ({
  song,
  tempos: [{ label: '기본', bpm: song.bpm }],
});

export const PLAYLIST: readonly PlaylistEntry[] = [
  atOwnTempo(TITLE),
  { song: SHOP_DAY, tempos: SHOP_DAY_TEMPOS },
  atOwnTempo(MENU),
  atOwnTempo(LONELY),
  atOwnTempo(LEMON_CAKE),
  atOwnTempo(REUNION),
  atOwnTempo(SMILE),
];
