/**
 * 주소 뒤에 ?seed=숫자 를 붙이면 손님과 주문이 매번 똑같이 나온다.
 * 같은 판을 다시 해 보거나, 화면 캡처 스크립트로 정해진 순서를 눌러 볼 때 쓴다.
 */
export function readSeed(): number {
  const seed = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seed : Date.now();
}
