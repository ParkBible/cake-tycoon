import { LEMON_CAKE } from '../music/lemonCake';
import { mingu, narrate, saemi, type Actor, type StoryCut, type StoryLine } from '../story';
import type { SeatPiece } from './windowSeat';

// 창가 자리에 새것을 놓은 저녁에 그날 이야기보다 먼저 보는 짧은 장면.
// 엔딩의 반전 때문에 새미는 말을 돌리기는 해도 거짓말은 하지 않는다 (PLAN2.md 4장)

/** 새로 놓은 것이 가려지지 않게 창가 자리 오른쪽에 나란히 선다 */
const BY_THE_WINDOW: readonly Actor[] = [
  { person: 'saemi', pose: 'stand', spot: 'window-right' },
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
];

const byTheWindow = (...lines: readonly StoryLine[]): StoryCut => ({
  backdrop: 'shop-evening',
  actors: BY_THE_WINDOW,
  cake: null,
  music: LEMON_CAKE,
  lines,
});

export const SEAT_STORIES: Readonly<Record<SeatPiece, StoryCut>> = {
  table: byTheWindow(
    narrate('덕배 아저씨가 트럭으로 레이스 탁자를 실어다 주었다.'),
    saemi('짠! 이제 덜컹거려서 포크가 도망가는 일은 없겠다.', 'laugh'),
    narrate('민구가 식탁보 끝을 두 손가락으로 조심조심 폈다.'),
    mingu('…이거, 만져도 되는 거 맞나.'),
    saemi('탁자는 만지라고 있는 거야!', 'laugh'),
    narrate('민구는 "예약" 종이를 레이스 위에 똑바로 세웠다. 세 번 고쳐 세웠다.'),
  ),
  chairs: byTheWindow(
    saemi('의자 왔다! 봐, 등받이가 하트야, 하트!', 'laugh'),
    mingu('…앉아 봤다. 삐걱했다.'),
    saemi('네가 앉으니까 그렇지! 그건 다온이 키에 맞춘 거라고.', 'worried'),
    mingu('근데 왜 두 개냐.'),
    saemi('마주 앉을 사람이 있어야지. 하나는 네 자리야.'),
    mingu('…….', 'surprised'),
    narrate('그날 밤 민구는 의자 다리 하나에 몰래 나무를 덧댔다.'),
  ),
  curtain: byTheWindow(
    narrate('민구는 사다리도 없이 까치발로 커튼을 달았다.'),
    saemi('네 키가 이렇게 쓸모 있을 줄이야!', 'laugh'),
    mingu('…커튼 달려고 큰 건 아니다.'),
    saemi('아침에 해가 들면 레이스 그림자가 탁자에 꽃처럼 떨어질 거야.'),
    narrate('"언젠가 공주님처럼 예쁜 곳에서 케이크를 먹고 싶어." 병실에서 들은 말이 떠올랐다.'),
    mingu('…조금은 비슷해졌나.'),
    saemi('조금은 무슨. 아주 많이!', 'laugh'),
  ),
  lamp: byTheWindow(
    narrate('불을 켜자 작은 왕관이 탁자 위에서 반짝였다.'),
    saemi('예쁘다…. 이제 진짜 공주님 자리네.'),
    mingu('등에 왕관까지 달아야 하나.'),
    saemi('네가 고른 거거든?!', 'laugh'),
    mingu('…….'),
    narrate('민구는 불을 끄려다 말고 빈 의자를 한참 바라보았다.'),
    mingu('…이제 앉을 사람만 있으면 된다.'),
    saemi('…응. 제일 먼저 앉게 해 주자.'),
  ),
};
