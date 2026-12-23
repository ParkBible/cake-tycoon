import type { Layer, ToneChannel } from '../../audio/notation';

// 채널 몇 개로도 소리가 풍부하게 들리도록 여러 곡이 같이 쓰는 음색. 곡에는 크기와 악보만 적는다.
// 멜로디·베이스·드럼은 가운데에 두고, 화음과 메아리는 왼쪽, 둘째 목소리와 멜로디의 겹은 오른쪽에 벌린다.
// 느린 곡에 길게 까는 화음은 양쪽에 하나씩 둔다.
// 휴대폰은 왼쪽과 오른쪽을 스피커 하나로 합치기도 해서, 끝까지 벌리지 않는다

type Voice = Omit<ToneChannel, 'volume' | 'bars'>;

/** 살짝 높은 음을 겹쳐 멜로디를 두껍게 한다. 느린 곡의 긴 음에서는 떨리는 것처럼 들려서 쓰지 않는다 */
const LEAD_DOUBLE: Layer = { delaySteps: 0, semitones: 0.07, level: 0.45, pan: 0.5 };

/** 한 박에서 한 칸 모자라게 따라오는 메아리. 딱 한 박이면 다음 멜로디 음에 가려서 안 들린다 */
export function echoOf(stepsPerBar: number): Layer {
  return { delaySteps: stepsPerBar / 4 - 1, semitones: 0, level: 0.35, pan: -0.6 };
}

export function leadVoice(stepsPerBar: number): Voice {
  return {
    kind: 'tone',
    label: '멜로디',
    wave: 'pulse25',
    layers: [LEAD_DOUBLE, echoOf(stepsPerBar)],
  };
}

/** 멜로디를 아래에서 따라 부르는 목소리 (harmony.ts) */
export const DUET_VOICE: Voice = { kind: 'tone', label: '둘째 목소리', wave: 'pulse50', pan: 0.35 };

export const CHORD_VOICE: Voice = { kind: 'tone', label: '화음', wave: 'pulse12', pan: -0.45 };

export const MUSIC_BOX_VOICE: Voice = { ...CHORD_VOICE, label: '오르골' };

/**
 * 느린 곡에 길게 까는 화음. 반대쪽에 살짝 어긋난 음을 겹쳐서, 옛날 게임의 현악기처럼 여럿이 켜는 소리로 만든다.
 * 멜로디와 달리 작게 깔려서, 겹친 음이 출렁여도 떨림으로 튀지 않는다
 */
export function padVoice(label: string, pan: number): Voice {
  return {
    kind: 'tone',
    label,
    wave: 'pulse25',
    pan,
    articulation: 'swell',
    layers: [{ delaySteps: 0, semitones: 0.08, level: 0.7, pan: -pan }],
  };
}

/** 한 옥타브 위를 작게 겹친다. 휴대폰처럼 작은 스피커는 낮은 베이스를 거의 못 낸다 */
export const BASS_VOICE: Voice = {
  kind: 'tone',
  label: '베이스',
  wave: 'triangle',
  layers: [{ delaySteps: 0, semitones: 12, level: 0.35, pan: 0 }],
};
