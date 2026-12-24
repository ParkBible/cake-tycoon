import { LEMON_CAKE } from '../music/lemonCake';
import {
  deokbae,
  mingu,
  narrate,
  ring,
  saemi,
  teaGrandpa,
  type Actor,
  type StoryCut,
  type StoryLine,
} from '../story';
import type { FolkId } from './cast';
import type { FavorId } from './favors';

// 이웃의 부탁을 맡은 날 저녁에 그날 이야기보다 먼저 보는 짧은 장면. 못 지켜도 야단치는 사람은 없다.
// 뒤에 이어지는 3일차 저녁이 "문을 닫으려는데 종이 울렸다"로 시작해서, 여기서는 아직 설거지를 하고 있다

export interface FavorEnding {
  readonly kept: StoryCut;
  readonly missed: StoryCut;
}

const cutWith =
  (actors: readonly Actor[]) =>
  (...lines: readonly StoryLine[]): StoryCut => ({
    backdrop: 'shop-evening',
    actors,
    cake: null,
    music: LEMON_CAKE,
    lines,
  });
/** 이웃이 문 앞까지 찾아온다 */
const visitedBy = (person: FolkId) =>
  cutWith([
    { person: 'saemi', pose: 'stand', spot: 'opposite-seat' },
    { person: 'mingu', pose: 'stand', spot: 'beside-table' },
    { person, pose: 'stand', spot: 'door' },
  ]);
const afterWork = cutWith([
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'saemi', pose: 'stand', spot: 'door' },
]);
const withDeokbae = visitedBy('deokbae');
const withTeaGrandpa = visitedBy('tea-grandpa');

const GRANDPA_COMES_IN = [
  ring('마지막 접시를 씻는데 종이 울렸다. 찻집 할아버지였다.'),
  narrate('할아버지는 뒷짐을 지고 손님 의자를 하나씩 쓸어 보았다.'),
];
/** 할머니는 오지 않고 봉지만 두고 간다 */
const BAG_ON_THE_DOOR = narrate('입간판을 들이려는데 문고리에 작은 봉지가 걸려 있었다.');

export const FAVOR_ENDINGS: Readonly<Record<FavorId, FavorEnding>> = {
  // 덕배는 돌아온 상구파를 만나러 먼저 트럭으로 간다. 바로 뒤에 찬이가 "아까 다 돌려주고 왔어요"라고 한다
  'ripe-strawberries': {
    kept: withDeokbae(
      ring('마지막 접시를 씻는데 종이 울렸다. 덕배가 빈 상자를 안고 뛰어 들어왔다.'),
      deokbae('봐요, 바닥! 딸기 상자 바닥이 보여요! 이게 몇 년 만이야!', 'stirred'),
      deokbae('케이크 먹은 사람들이 그 딸기 달래요. 값도 안 물어보고!'),
      mingu('…딸기가 좋았습니다.'),
      deokbae('아니지, 우리가 좋았던 거지! 우리 민구!', 'stirred'),
      mingu('…우리 민구.', 'surprised'),
      saemi('어? 너 귀 빨개졌다!', 'laugh'),
      mingu('…오븐 때문이다.'),
      deokbae('어라, 트럭 앞에서 누가 서성거리네? 나 먼저 가 볼게요. 내일 봐요!'),
    ),
    missed: withDeokbae(
      ring('마지막 접시를 씻는데 종이 울렸다. 덕배가 딸기 상자를 안고 터덜터덜 들어왔다.'),
      deokbae('조금 남았어요. 아니, 사장님 탓 아니에요! 새벽에 신난 내 탓이지.'),
      mingu('…주십시오. 잼으로 만들겠습니다.'),
      deokbae('잼! 그래, 잼은 안 무르지! 사장님, 천재예요?', 'stirred'),
      saemi('너 잼 만들 줄 알아?'),
      mingu('…지금부터 배운다.'),
      deokbae('하하! 첫 병은 내 거예요. 어라, 트럭 앞에 누가 있네? 가 볼게요!', 'stirred'),
    ),
  },
  'empty-chairs': {
    kept: withTeaGrandpa(
      ...GRANDPA_COMES_IN,
      teaGrandpa('빈속으로 돌아간 손님이 하나도 없었구먼.'),
      mingu('…어떻게 아십니까.'),
      teaGrandpa('찻집 앞에 앉아서 세었지. 다들 배를 두드리며 지나가더라고.'),
      saemi('할아버지, 하루 종일 그것만 세셨어요?', 'laugh'),
      teaGrandpa('장기보다 재미있던데.', 'stirred'),
      teaGrandpa('찻집 앞에 의자를 하나 더 내놓겠네. 자네 것일세.'),
      mingu('…제가 앉으면 부서질지도 모릅니다.'),
      teaGrandpa('허허, 그럼 고쳐 주게. 갈 테니 나오지 말고.', 'stirred'),
    ),
    missed: withTeaGrandpa(
      ...GRANDPA_COMES_IN,
      teaGrandpa('오늘은 그냥 일어난 사람도 있었지?'),
      mingu('…네. 죄송합니다.'),
      teaGrandpa('찻집을 그리 오래 했어도, 한 명도 안 놓친 날은 며칠 안 되네.'),
      teaGrandpa('의자를 닦아 두게. 그 사람이 내일 또 올지 누가 아나.'),
      mingu('…지금 닦겠습니다.'),
      teaGrandpa('내일이라니까. 거참, 급한 총각일세.', 'stirred'),
    ),
  },
  'seven-in-a-row': {
    kept: afterWork(
      BAG_ON_THE_DOOR,
      saemi('어, 이거 뭐지? …사탕이다! 하나, 둘, 셋… 일곱 개!'),
      mingu('…레몬이네.'),
      saemi('누가 두고 간 거지?'),
      mingu('한 번은 운이고, 두 번은 우연이다.'),
      saemi('…뭐?', 'worried'),
      mingu('일곱 번이면 솜씨고.'),
      narrate('민구는 봉지를 앞치마 주머니에 넣고, 그 위를 두 번 두드렸다.'),
    ),
    missed: afterWork(
      BAG_ON_THE_DOOR,
      saemi('사탕 한 알이네? 봉지에 뭐라고 적혀 있다. …"다시."'),
      mingu('…….'),
      saemi('다시? 뭘 다시 하라는 거야?'),
      mingu('…네.'),
      saemi('봉지한테 왜 대답해!', 'laugh'),
    ),
  },
};
