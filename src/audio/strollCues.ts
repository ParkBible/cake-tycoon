import type { BrewVerdict } from '../core/alley/brewGame';
import type { StrollEvent } from '../core/alley/stroll';
import { STEEP_SEMITONES, type SfxId } from '../data/sfx';
import type { SfxCue } from './dayCues';

/** 건너뛸 때는 버튼 소리만 난다 */
type AudibleEvent = Exclude<StrollEvent, { readonly type: 'skipped' }>;

const EVENT_SFX: Readonly<
  Record<Exclude<AudibleEvent['type'], 'steeped' | 'poured' | 'befriended'>, SfxId>
> = {
  rewarded: 'favor',
  promised: 'favor',
  pushed: 'push',
  hit: 'serve',
  missed: 'rejected',
  jumped: 'jump',
  splashed: 'splash',
  barked: 'bark',
  flawless: 'favor',
  ducked: 'duck',
  dodged: 'dodge',
  flicked: 'flick',
  hurt: 'hurt',
  downed: 'downed',
  rescued: 'bark',
  moved: 'doorbell',
  brewed: 'favor',
  whisked: 'whisk',
  thickened: 'serve',
  spattered: 'splash',
  grated: 'grate',
  peeled: 'serve',
  unripe: 'rejected',
  pithy: 'angry',
  sliced: 'slice',
  crooked: 'rejected',
  prepped: 'favor',
};

const VERDICT_SFX: Readonly<Record<BrewVerdict, SfxId>> = {
  perfect: 'combo',
  fine: 'serve',
  weak: 'rejected',
  bitter: 'angry',
};

/** 도와준 보람을 알리는 소리가 끝나고 나서 하트가 찬다 */
const HEART_DELAY_SEC = 0.55;

/** 골목과 건물 안에서 일어난 일마다 낼 효과음 */
export function strollCueFor(event: AudibleEvent): SfxCue {
  switch (event.type) {
    case 'steeped':
      // 진해질수록 높은 소리가 나서, 색을 구별하기 어려워도 귀로 센다
      return { id: 'drip', semitones: STEEP_SEMITONES[event.shade - 1] ?? 0 };
    case 'befriended':
      return { id: 'heart', delaySec: HEART_DELAY_SEC };
    case 'poured':
      return { id: VERDICT_SFX[event.verdict] };
    default:
      return { id: EVENT_SFX[event.type] };
  }
}
