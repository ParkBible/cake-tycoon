// 소리 크기를 잰 결과의 모양. 재는 쪽(measure.ts)은 브라우저에서, 판정하는 쪽(scripts/check-music.ts)은
// Node에서 돌아서, 둘 다 읽을 수 있게 타입만 따로 둔다.

export interface SfxLevels {
  readonly label: string;
  /** 가장 큰 순간의 크기. 1을 넘으면 소리가 깨진다 */
  readonly peak: number;
}

export interface SongLevels extends SfxLevels {
  /** 한 바퀴 길이 */
  readonly loopSec: number;
  /** 평균 크기. 너무 작으면 거의 안 들린다 */
  readonly rms: number;
  /** 끝에서 처음으로 넘어가는 이음새의 평균 크기. 평소보다 훨씬 작으면 이음새에서 소리가 끊긴다 */
  readonly seamRms: number;
  /** 높은 소리만 남겼을 때의 평균 크기. 크면 귀를 찌른다. 어디부터 높은 소리인지는 measure.ts의 SHRILL_FROM_HZ */
  readonly shrillRms: number;
}
