import type { DayEvent } from '../core/day';
import { CAKE_FLIGHT_MS } from '../data/effects';
import { COMBO_SEMITONES, POUR_SEMITONES, type SfxId } from '../data/sfx';
import type { SfxOptions } from './gameAudio';

/** 돈은 케이크가 손님에게 닿아야 나온다. 내주기 소리와 같이 나면 뭉개져서 하나로 들리기도 한다 */
const COIN_DELAY_SEC = CAKE_FLIGHT_MS / 1000;
/** 덥석 잡는 소리에 묻히지 않게 한 박자 늦춘다 */
const CAUGHT_COIN_DELAY_SEC = 0.12;

/** 째려본 다음에 달아난다 */
const SCAMPER_DELAY_SEC = 0.1;

export interface SfxCue extends SfxOptions {
  readonly id: SfxId;
}

/** 장사 중에 일어난 일마다 낼 효과음. 화면 연출만 있는 일이면 빈 목록 */
export function cuesFor(event: DayEvent): readonly SfxCue[] {
  switch (event.type) {
    case 'customer-arrived':
      return [{ id: 'doorbell' }];
    case 'baked':
      return [{ id: 'baked' }];
    case 'burnt':
      return [{ id: 'burnt' }];
    case 'served':
      return event.earned === null
        ? [servedCue(event.streak)]
        : [servedCue(event.streak), { id: 'coin', delaySec: COIN_DELAY_SEC }];
    case 'tea-served':
      return [servedCue(event.streak), { id: 'coin', delaySec: COIN_DELAY_SEC }];
    case 'tea-rising':
      return [{ id: 'pour', semitones: POUR_SEMITONES[event.step - 1] ?? 0 }];
    case 'tea-enough':
      return [{ id: 'enough' }];
    case 'tea-spilled':
      return [{ id: 'splash' }];
    case 'rejected':
      return [{ id: 'rejected' }];
    case 'customer-left':
      return [{ id: 'angry' }];
    case 'scary-arrived':
      return [{ id: 'thud' }];
    case 'glared':
      return [{ id: 'glare' }];
    case 'shooed':
      return [{ id: 'glare' }, { id: 'scamper', delaySec: SCAMPER_DELAY_SEC }];
    case 'sneaking':
      return [{ id: 'sneak' }];
    case 'caught':
      return [{ id: 'caught' }, { id: 'coin', delaySec: CAUGHT_COIN_DELAY_SEC }];
    case 'escaped':
      return [{ id: 'scamper' }];
    case 'favor-done':
      return [{ id: 'favor' }];
    // 앉거나 받거나 떠나는 소리와 함께 온다
    case 'neighbor-spoke':
    case 'scary-left':
    case 'favor-failed':
    case 'rush-started':
    case 'rush-ended':
    case 'closing':
    case 'closed':
      return [];
  }
}

/** 두 번째부터 콤보 소리로 바뀌고, 이어질수록 높아지다가 맨 끝 음에서 머문다 */
function servedCue(streak: number): SfxCue {
  if (streak < 2) return { id: 'serve' };
  return { id: 'combo', semitones: COMBO_SEMITONES[streak - 2] ?? COMBO_SEMITONES.at(-1) };
}
