import {
  bark,
  deokbae,
  mingu,
  narrate,
  saemi,
  say,
  sundeok,
  walkTo,
  yuna,
  type AlleyStep,
} from './script';
import { RESIDENT_XS } from './smallTalk';

/** 지금까지 만든 마지막 날. V2부터 늘려 간다 (PLAN2.md 7장) */
export const LAST_ALLEY_DAY = 3;

export type StoryPersonId = 'saemi' | 'sundeok' | 'yuna';

/** 날마다 하나씩 있는 메인 이야기. 도울 수 있는 횟수를 쓰지 않는다 */
export interface MainStory {
  readonly person: StoryPersonId;
  /** 민구를 기다리는 자리. 골목 좌표 */
  readonly x: number;
  readonly steps: readonly AlleyStep[];
  /** 이야기가 끝나고 돌아가는 자리 */
  readonly leavesTo: number;
  /** 돌아간 자리에 계속 있는지. 아니면 거기서 모습을 감춘다 */
  readonly staysAround: boolean;
  /** 민구가 짐을 들고 걷는지 */
  readonly isCarrying: boolean;
}

/** 1일차부터 차례로 */
export const MAIN_STORIES: readonly MainStory[] = [
  {
    person: 'saemi',
    x: 194,
    leavesTo: RESIDENT_XS.saemi,
    staysAround: true,
    isCarrying: false,
    steps: [
      say(
        saemi('드디어 문 여는 날이다! 그 전에 동네 한 바퀴 돌면서 인사하자.', 'laugh'),
        mingu('…꼭 가야 하나.'),
        saemi('사장님이 인사를 다녀야 손님이 오지. 얼른!'),
      ),
      walkTo('truck'),
      say(
        saemi('덕배 아저씨, 안녕하세요! 저 분홍 가게가 저희 가게예요.', 'laugh'),
        deokbae('오, 새미 왔구나! …그런데 뒤에 계신 분은?'),
        mingu('사장입니다.'),
        deokbae('히익.'),
      ),
      walkTo('bus-stop'),
      say(
        bark('왈! 왈왈! 으르르….'),
        mingu('…나 아무것도 안 했다.'),
        saemi('얼굴이 했지. 괜찮아, 자주 보면 다들 익숙해질 거야.', 'laugh'),
        saemi('문 열 때까지 시간이 좀 있어. "!"가 뜬 사람을 도와줘 봐. 세 번까지는 될 거야.'),
        saemi('다 돌았으면 가게 문을 눌러. 나 먼저 가 있을게!'),
      ),
    ],
  },
  {
    person: 'sundeok',
    x: 248,
    leavesTo: 902,
    staysAround: false,
    isCarrying: true,
    steps: [
      say(
        narrate('할머니 한 분이 제 몸만 한 보따리를 들고 서 있다. 민구를 보자 꼭 끌어안는다.'),
        sundeok('…돈 없어.'),
        mingu('들어 드리겠습니다.'),
        sundeok('…….'),
        mingu('어디까지 가십니까.'),
        sundeok('…저 끝까지. 달걀 있으니까 뛰지 마.'),
      ),
      walkTo('teahouse'),
      say(
        sundeok('덩치는 산만 한데 걸음은 조용하네.'),
        mingu('달걀이 있다고 하셔서.'),
        sundeok('…….'),
      ),
      walkTo('bakery'),
      say(
        sundeok('됐어. 여기서부터는 내가 들어.'),
        narrate('할머니는 고맙다는 말도 없이 사탕 하나를 쥐여 주고 갔다.'),
        mingu('…레몬 맛이네.'),
      ),
    ],
  },
  {
    person: 'yuna',
    x: 248,
    leavesTo: 980,
    staysAround: false,
    isCarrying: false,
    steps: [
      say(
        yuna('저기요. …혹시.'),
        yuna('진짜 그 민구 선수예요?'),
        mingu('…옛날 일이다.'),
        yuna('역시! 볼에 흉터 보고 알았어요! 저 경기 하나도 안 빼놓고 다 봤단 말이에요.'),
        mingu('지금은 케이크 굽는다.'),
        yuna('……케이크요? 그 주먹으로?'),
        narrate('학생은 분홍 앞치마를 한참 노려보았다.'),
        yuna('…그럼 이제 안 싸워요? 진짜로요?'),
        mingu('…….'),
        narrate('학생은 입술을 꾹 깨물더니 그대로 뛰어가 버렸다.'),
      ),
    ],
  },
];
