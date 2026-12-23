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

/**
 * 주소 뒤에 ?tall=1 을 붙이면 창이 세로로 길 때 세로 배치로 보여 준다.
 * 모든 화면에 세로 배치가 생길 때까지만 쓰는 임시 옵션이다. 다 만들면 이 옵션과
 * index.html의 화면 돌리기 안내를 함께 없애고 누구에게나 세로 배치를 보여 준다
 */
export function isTallAllowed(): boolean {
  return params().get('tall') === '1';
}

/** 주소 뒤에 ?scene=gallery 처럼 붙인 장면 이름. 어떤 장면이 있는지는 main.ts가 안다 */
export function readStartScene(): string | null {
  return params().get('scene');
}
