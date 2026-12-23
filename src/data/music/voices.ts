import type { Layer, ToneChannel } from '../../audio/notation';

// 채널 몇 개로도 소리가 풍부하게 들리도록 여러 곡이 같이 쓰는 음색.
// 멜로디·베이스·드럼은 가운데에 두고, 화음과 메아리는 왼쪽, 둘째 목소리와 멜로디의 겹은 오른쪽에 벌린다.
// 휴대폰은 왼쪽과 오른쪽을 스피커 하나로 합치기도 해서, 끝까지 벌리지 않는다

/**
 * 멜로디에 겹치는 소리. 살짝 높은 음을 겹쳐 두껍게 하고, echoSteps칸 뒤에 메아리를 붙인다.
 * 메아리는 한 박보다 조금 짧게 둔다. 박자에 딱 맞으면 다음 멜로디 음에 가려서 안 들린다
 */
export function leadLayers(echoSteps: number): readonly Layer[] {
  return [
    { delaySteps: 0, semitones: 0.07, level: 0.45, pan: 0.6 },
    { delaySteps: echoSteps, semitones: 0, level: 0.35, pan: -0.6 },
  ];
}

/** 베이스에 한 옥타브 위를 작게 겹친다. 휴대폰처럼 작은 스피커는 낮은 베이스를 거의 못 낸다 */
export const BASS_LAYERS: readonly Layer[] = [
  { delaySteps: 0, semitones: 12, level: 0.35, pan: 0 },
];

export const CHORD_PAN = -0.45;

/** 멜로디를 아래에서 따라 부르는 목소리 (harmony.ts) */
export const SECOND_VOICE = {
  kind: 'tone',
  label: '둘째 목소리',
  wave: 'pulse50',
  pan: 0.35,
} as const satisfies Partial<ToneChannel>;
