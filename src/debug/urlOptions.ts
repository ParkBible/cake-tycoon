const params = (): URLSearchParams => new URLSearchParams(window.location.search);

/**
 * 주소 뒤에 ?seed=숫자 를 붙이면 손님과 주문이 매번 똑같이 나온다.
 * 같은 판을 다시 해 보거나, 화면 캡처 스크립트로 정해진 순서를 눌러 볼 때 쓴다.
 */
export function readSeed(): number {
  const seed = Number(params().get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seed : Date.now();
}

/** 주소 뒤에 ?debug=1 을 붙이면 개발용 단축키가 켜진다 (debug/gameDebug.ts) */
export function isDebugMode(): boolean {
  return params().get('debug') === '1';
}

/** 주소 뒤에 ?scene=gallery 처럼 붙이면 그 개발용 화면부터 연다. 값은 Phaser 장면 이름 */
const START_SCENES: Readonly<Record<string, string>> = { gallery: 'Gallery', jukebox: 'Jukebox' };

export function readStartScene(): string | null {
  const name = params().get('scene');
  if (name === null || !Object.hasOwn(START_SCENES, name)) return null;
  return START_SCENES[name] ?? null;
}
