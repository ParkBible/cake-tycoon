import { isStars, type Stars } from '../core/scoring';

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

/** 주소 뒤에 ?scene=alley&day=3 처럼 붙이면 2판을 그날 아침부터 구경한다. 안 붙였거나 숫자가 아니면 null */
export function readStartDay(): number | null {
  const day = Number(params().get('day') ?? NaN);
  return Number.isInteger(day) ? day : null;
}

/** 주소 뒤에 ?scene=alley&day=2&stars=3 처럼 붙이면 전날 장사에서 별을 그만큼 딴 아침이 된다. 안 붙였으면 null */
export function readStars(): Stars | null {
  const text = params().get('stars');
  const stars = text === null ? null : Number(text);
  return isStars(stars) ? stars : null;
}

/** 주소 뒤에 ?scene=gallery 처럼 붙인 장면 이름. 어떤 장면이 있는지는 main.ts가 안다 */
export function readStartScene(): string | null {
  return params().get('scene');
}
