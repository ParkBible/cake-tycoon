import type { StoryPersonId } from './cast';
import {
  ask,
  bark,
  chan,
  deokbae,
  duchil,
  fight,
  gather,
  hangyeol,
  leave,
  mingu,
  narrate,
  option,
  returnBundle,
  saemi,
  sanggu,
  say,
  sundeok,
  takeBundle,
  walkTo,
  yuna,
  type AlleyStep,
} from './script';
import { RESIDENT_XS } from './smallTalk';
import { ALLEY_PLACES, ELBOW_ROOM, FIGHT_DISTANCE } from './street';

/** 지금까지 만든 마지막 날. V2부터 늘려 간다 (PLAN2.md 7장) */
export const LAST_ALLEY_DAY = 3;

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
  /** 짐을 들고 나오는지. 언제 민구가 받아 드는지는 대본에 적는다 */
  readonly hasBundle: boolean;
}

/** 민구 등 뒤에 바짝 붙어 서는 거리. 안고 있는 보따리와는 반대쪽이라 말할 때보다 가까워도 안 겹친다 */
const BEHIND_MINGU = 31;

// 싸울 때 서는 자리. 민구와 맞붙는 사람 뒤로 나머지가 한 사람만큼씩 떨어져 서고, 함께 온 사람은 민구 등 뒤로 물러난다
const FOE_X = ALLEY_PLACES.ambush + FIGHT_DISTANCE;
const SECOND_X = FOE_X + ELBOW_ROOM;
const THIRD_X = SECOND_X + ELBOW_ROOM;
const BEHIND_MINGU_X = ALLEY_PLACES.ambush - BEHIND_MINGU;
// 빵집 앞에서 웃는 얼굴의 남자와 마주쳤을 때. 할머니가 민구 등 뒤로 물러나 소매를 붙든다
const SMILING_MAN_X = ALLEY_PLACES.bakery + FIGHT_DISTANCE;
const HOLDING_SLEEVE_X = ALLEY_PLACES.bakery - BEHIND_MINGU;

/** 1일차부터 차례로 */
export const MAIN_STORIES: readonly MainStory[] = [
  {
    person: 'saemi',
    x: 194,
    leavesTo: RESIDENT_XS.saemi,
    staysAround: true,
    hasBundle: false,
    steps: [
      say(
        saemi('드디어 문 여는 날이다! 민구야, 떨려?', 'laugh'),
        mingu('…안 떨린다.'),
        saemi('목소리는 떨리는데? 문 열기 전에 동네 한 바퀴 돌면서 인사하자.', 'laugh'),
        mingu('…꼭 가야 하나.'),
        saemi('어제 우리 가게 앞에서 세 명이 뒷걸음질 쳤어. 인사부터 해야 손님이 오지!'),
        saemi('자, 연습. 웃으면서 "안녕하세요" 해 봐.'),
      ),
      ask(
        option(
          '이를 다 드러내고 웃는다',
          mingu('안녕하세요!!', 'glare'),
          narrate('담장 위의 비둘기가 푸드덕 날아갔다.'),
          saemi('…응. 웃지는 말고, 인사만 하자.', 'worried'),
        ),
        option(
          '고개만 꾸벅 숙인다',
          mingu('…안녕하십니까.'),
          saemi('시합 전에 상대한테 하는 인사 같은데…. 그래도 그게 제일 너답다!', 'laugh'),
        ),
      ),
      walkTo(
        'truck',
        saemi('저기 과일 트럭 보이지? 덕배 아저씨야. 이 골목 소식은 저분이 다 아셔.'),
        mingu('…딸기가 좋네.'),
        saemi('오, 벌써 사장님 눈인데?', 'laugh'),
      ),
      say(
        saemi('덕배 아저씨, 안녕하세요! 저 분홍 가게가 저희 가게예요.', 'laugh'),
        deokbae('오, 새미 왔구나! 그 공주님 성 같은 가게? 사장님이 누군가 했더니….'),
        mingu('접니다.'),
        deokbae('히익! 자, 자릿세는 어제 드렸는데요!!', 'stirred'),
        mingu('…자릿세?', 'surprised'),
        saemi('아저씨, 얘는 민구예요! 케이크 굽는 사람!', 'worried'),
      ),
      ask(
        option(
          '"무서운 사람 아닙니다."',
          mingu('무서운 사람 아닙니다.'),
          deokbae('무서운 사람들이 꼭 그렇게 말하던데….', 'stirred'),
        ),
        option(
          '"사과 하나 주십시오."',
          mingu('사과 하나 주십시오.'),
          deokbae('어, 도, 돈을 내시네…? 진짜 손님이셨네!', 'stirred'),
        ),
      ),
      say(
        deokbae('미안해요. 요즘 웬 녀석들이 자릿세를 내라고 돌아다녀서 그만….'),
        saemi('자릿세요? 여기 그런 거 없잖아요!', 'worried'),
        deokbae('쉿, 저기 온다…!', 'stirred'),
      ),
      gather({ chan: ALLEY_PLACES.truck - FIGHT_DISTANCE }),
      say(
        chan('덕배 아저씨! 오늘 치 자릿세!'),
        deokbae('어, 어제 드렸잖아요…!', 'stirred'),
        chan('어제는 어제고! …어? 거기 분홍 앞치마는 또 뭐야?'),
        saemi('…저기요, 모자 거꾸로 썼어요.'),
        chan('이건 원래 이렇게 쓰는 거거든?! 나 상구파 막내, 찬이야!', 'stirred'),
        chan('여기서 장사하려면 하루에 천 원, 아니, 만 원씩 내야 돼!'),
      ),
      ask(
        option(
          '"…얼마라고?"',
          mingu('…얼마라고?', 'glare'),
          chan('처, 천 원만…. 아니지! 왜 내가 깎아 주고 있어!', 'stirred'),
        ),
        option(
          '"아저씨한테 사과부터 해."',
          mingu('아저씨한테 사과부터 해.', 'glare'),
          chan('사, 사과는 세 개밖에 안 가져갔…. 아, 그 사과가 아니야?!', 'stirred'),
        ),
      ),
      say(
        chan('더, 덩치만 크면 다야? 덤벼!', 'stirred'),
        narrate('민구는 주먹을 쥐었다가 천천히 폈다.'),
        saemi('민구야, 안 돼! 너 무릎도 그렇고, 손도….', 'worried'),
        mingu('주먹은 안 쓴다. 케이크 만들 손이다.'),
        mingu('딱밤이면 된다.', 'glare'),
      ),
      fight('chan'),
      say(
        chan('아야야야!! 이마! 내 이마!!', 'stirred'),
        mingu('더 할래?', 'glare'),
        chan('우, 우리 상구 형님한테 다 이를 거야! 두고 봐!!', 'stirred'),
      ),
      leave('chan'),
      say(
        deokbae('세상에…. 저 녀석들한테 한마디 한 사람은 처음이에요!', 'stirred'),
        deokbae('사장님, 이거 가져가요. 오늘 제일 잘생긴 사과야!'),
        mingu('…감사합니다.'),
        saemi('봐, 벌써 한 명은 안 무서워하잖아! 정류장까지만 더 가 보자.', 'laugh'),
      ),
      walkTo(
        'bus-stop',
        saemi('근데 딱밤이 뭐야, 딱밤이. 너 어릴 때도 나한테 그랬잖아.', 'laugh'),
        mingu('그때는 살살 했다.'),
        saemi('안 살살 했거든? …그래도 주먹 안 쓴 거, 멋있었어.'),
        mingu('…크림 발라야 하니까.'),
      ),
      say(
        bark('왈! 왈왈! 으르르….'),
        mingu('…나 아무것도 안 했다.'),
        saemi('얼굴이 했지. 괜찮아, 자주 보면 다들 익숙해질 거야.', 'laugh'),
        saemi('문 열 때까지 시간이 좀 있어. "!"가 뜬 사람을 도와줘 봐. 세 번까지는 될 거야.'),
        saemi('참, 찻집도 벌써 문 열었더라. 들어가서 할아버지한테 인사드려!'),
        saemi('다 돌았으면 가게 문을 눌러. 나 먼저 가 있을게!'),
      ),
    ],
  },
  {
    person: 'sundeok',
    x: 248,
    leavesTo: 902,
    staysAround: false,
    hasBundle: true,
    steps: [
      say(
        narrate('할머니 한 분이 제 몸만 한 보따리를 들고 서 있다. 민구를 보자 꼭 끌어안는다.'),
        sundeok('…돈 없어.'),
        mingu('돈 말고 짐을 주십시오.'),
        sundeok('짐도 못 줘.'),
      ),
      ask(
        option(
          '"들어 드리겠습니다."',
          mingu('…들어 드리겠다는 말이었습니다.'),
          sundeok('그럼 그렇게 말을 해야지.'),
        ),
        option(
          '말없이 등을 내민다',
          narrate('민구는 그 자리에 쪼그려 앉아 넓은 등을 내밀었다.'),
          sundeok('나 말고 짐을 들어, 짐을.'),
        ),
      ),
      say(sundeok('저 끝까지 가. 달걀이 서른 알이야. 하나라도 깨지면 물어내.'), mingu('…서른 알.')),
      takeBundle,
      walkTo(
        'teahouse',
        sundeok('덩치는 산만 한데 걸음은 조용하네.'),
        mingu('달걀이 있다고 하셔서.'),
        sundeok('…손에 묻은 그건 뭐야. 밀가루?'),
        mingu('어제 가게를 열었습니다. 케이크 가게.'),
        sundeok('그 손으로?'),
        mingu('…다들 그렇게 묻습니다.'),
      ),
      walkTo(
        'ambush',
        sundeok('버터는 뭐 쓰는데.'),
        mingu('마트에서 제일 싼 걸로….'),
        sundeok('쯧. 그러니 냄새가 날아가지.'),
        mingu('…빵을 잘 아십니까?', 'surprised'),
        sundeok('몰라. 앞이나 봐. 누가 길을 막았네.'),
      ),
      gather({ sundeok: BEHIND_MINGU_X, duchil: FOE_X, chan: SECOND_X }),
      say(
        chan('두칠이 형, 저 사람이야! 내 이마 이렇게 만든 사람!!', 'stirred'),
        duchil('…크네.'),
        chan('여기서부터는 통행세 받는다! 할머니도 예외 없어!'),
        sundeok('…요즘 애들은 인사를 그렇게 하나.'),
        mingu('할머니, 제 뒤에 계십시오.', 'glare'),
        sundeok('달걀.'),
        mingu('한 알도 안 깨집니다.', 'glare'),
        duchil('…미안하다. 형님이 시켰다.'),
        narrate('꼬르르르륵. 두칠의 배에서 천둥소리가 났다.'),
        duchil('…신경 쓰지 마라. 간다.'),
      ),
      fight('duchil'),
      say(
        duchil('…졌다. 이마가 뜨겁다.'),
        chan('두칠이 형까지?! 보따리 들고 싸웠는데?!', 'stirred'),
        mingu('밥은 먹고 다니냐.'),
        duchil('…어제 점심에 먹었다.'),
      ),
      ask(
        option(
          '"배고프면 가게로 와라."',
          mingu('배고프면 가게로 와라. 케이크 있다.'),
          duchil('…케이크?', 'stirred'),
          chan('형, 넘어가지 마! 침 닦아, 침!', 'stirred'),
        ),
        option(
          '"남의 돈 뜯지 말고 밥 먹어라."',
          mingu('남의 돈 뜯지 말고 밥부터 먹어라.'),
          chan('뭐야…. 우리 엄마 같아.', 'stirred'),
          duchil('…엄마.', 'stirred'),
        ),
      ),
      say(chan('아, 아무튼! 내일은 진짜로 상구 형님이 온다! 각오해!!')),
      leave('duchil', 'chan'),
      say(
        sundeok('…싸움을 참 이상하게 하는구먼.'),
        mingu('달걀, 세어 보십시오.'),
        narrate('할머니는 보따리를 풀어 하나하나 세었다. 서른 알, 그대로였다.'),
        sundeok('…허. 제법이네.', 'stirred'),
      ),
      walkTo(
        'bakery',
        sundeok('그 앞치마는 누가 골랐어.'),
        mingu('제가 골랐습니다.'),
        sundeok('…취향 한번.', 'stirred'),
      ),
      gather({ sundeok: HOLDING_SLEEVE_X, hangyeol: SMILING_MAN_X }),
      say(
        narrate('빵집 모퉁이에서 하얀 양복을 입은 남자가 줄자를 감으며 걸어 나왔다.'),
        hangyeol('어머님! 아침부터 부지런하시네요.'),
        narrate('상구파 앞에서도 꿈쩍 않던 할머니가 민구의 소매를 꼭 붙들었다.'),
        hangyeol('짐꾼을 구하셨네요? 말씀하시지. 제가 댁까지 들어 드렸을 텐데.'),
        sundeok('…내 짐에 손대지 마.', 'stirred'),
        hangyeol('하하. 어머님은 한결같으세요. 저처럼요.'),
        hangyeol('어라, 짐꾼이 아니라 분홍 가게 사장님이셨네! 어제 케이크 잘 먹었습니다.'),
      ),
      ask(
        option(
          '"줄자로 뭘 재십니까."',
          mingu('줄자로 뭘 재십니까.'),
          hangyeol('골목이 얼마나 넓은지 재 보고 있어요. 곧 좋은 게 들어올 거거든요.'),
        ),
        option(
          '"싫다고 하십니다."',
          mingu('할머니가 싫다고 하십니다.', 'glare'),
          hangyeol('어머, 무서워라. …농담이에요. 저는 웃는 분이 좋더라고요.'),
        ),
      ),
      say(
        hangyeol('어머님, 그 일은 이번 주 안에 답을 주세요. 끝난 건 빨리 치워야죠.'),
        hangyeol('그럼 좋은 하루 보내세요!'),
      ),
      leave('hangyeol'),
      say(
        narrate('남자는 끝까지 웃으며 멀어졌다. 할머니는 그제야 소매를 놓았다.'),
        mingu('할머니, 아는 사람입니까.'),
      ),
      returnBundle,
      say(
        sundeok('…저런 건 안다고 하는 게 아니야. 됐어, 여기서부터는 내가 들어.'),
        narrate('할머니는 문 닫은 빵집 간판을 한참 올려다보았다.'),
        narrate('그러고는 고맙다는 말도 없이 사탕 하나를 쥐여 주고 갔다.'),
        mingu('…레몬 맛이네.'),
      ),
    ],
  },
  {
    person: 'yuna',
    x: 248,
    leavesTo: 980,
    staysAround: false,
    hasBundle: false,
    steps: [
      say(
        yuna('저기요. …잠깐만요. 거기 서 봐요.'),
        narrate('교복 입은 학생이 민구의 볼을 뚫어져라 들여다본다.'),
        yuna('어제 공원 앞에서 싸우는 거 봤어요. 그 피하는 동작, 아무나 못 하는 건데….'),
        yuna('아저씨, 진짜 그 민구 선수예요?!', 'stirred'),
      ),
      ask(
        option(
          '"옛날 일이다."',
          mingu('…옛날 일이다.'),
          yuna('역시!! 볼에 흉터 보고 알았어요!', 'stirred'),
        ),
        option(
          '"사람 잘못 봤다."',
          mingu('사람 잘못 봤다.'),
          yuna('거짓말할 때 딴 데 보는 거, 인터뷰 때랑 똑같거든요?!', 'stirred'),
        ),
      ),
      say(
        yuna('저 경기 하나도 안 빼놓고 다 봤어요! 방에 포스터도 있단 말이에요!', 'stirred'),
        mingu('…그걸 아직도 붙여 놨나.'),
        yuna('당연하죠! …근데 왜 앞치마예요? 그것도 분홍색.'),
      ),
      walkTo(
        'ambush',
        yuna('마지막 경기요. 저 텔레비전 앞에서 무릎 꿇고 봤어요.'),
        yuna('한 방이면 이겼잖아요. 딱 한 방.'),
        mingu('…그랬지.'),
        yuna('그럼 다시 하면 되죠! 다들 기다린다고요!'),
        mingu('지금은 케이크 굽는다.'),
        yuna('……케이크요? 그 주먹으로?'),
        mingu('주먹으로는 안 굽는다.'),
      ),
      gather({ yuna: BEHIND_MINGU_X, sanggu: FOE_X, duchil: SECOND_X, chan: THIRD_X }),
      say(
        sanggu('거기까지. …네가 우리 애들 이마를 저 꼴로 만든 녀석이냐.'),
        chan('맞아요, 형님! 저 앞치마!'),
        duchil('…조심해라. 딱밤이 맵다.'),
        sanggu('나 상구다. 이 골목의 주인이지. 이래 봬도 체육관까지 다닌 몸이야.'),
        chan('사흘 다녔어요!'),
        sanggu('쉿!! 그건 왜 말해!!', 'stirred'),
        yuna('와, 진짜 싸워요? 아저씨 파이팅!!', 'stirred'),
        sanggu('자릿세에 통행세에 이마값까지, 오늘 다 받아 가겠다!'),
        mingu('반죽이 기다린다. 빨리 끝내자.', 'glare'),
      ),
      fight('sanggu'),
      say(
        sanggu('크헉…! 자, 잠깐. 그 몸놀림, 어디서 봤는데….', 'stirred'),
        sanggu('미, 민구? 챔피언전의 그 민구?!', 'stirred'),
        yuna('이제 알았어요? 진짜 선수라고요!', 'stirred'),
        sanggu('사, 사인 한 장만…. 아니! 오늘은 이만 봐주는 거다!!', 'stirred'),
      ),
      leave('sanggu', 'duchil', 'chan'),
      say(
        narrate('상구는 이마를 감싸 쥐고 달아나다가 두 번 넘어졌다.'),
        yuna('대박…! 하나도 안 녹슬었잖아요! 이제 링에 다시 올라가는 거죠? 그쵸?', 'stirred'),
        narrate('민구는 대답 대신 무릎을 짚었다. 다리가 가늘게 떨리고 있었다.'),
        yuna('…어. 다리….'),
        mingu('…….'),
      ),
      ask(
        option(
          '"오늘은 케이크가 먼저다."',
          mingu('오늘은 케이크가 먼저다. 한번 먹으러 와라.'),
          yuna('……케이크 먹으려고 응원한 거 아니에요.'),
        ),
        option('무릎을 얼른 감춘다', mingu('…아무것도 아니다.'), yuna('…아무것도 아닌 게 아닌데.')),
      ),
      say(
        narrate('학생은 분홍 앞치마를 한참 노려보더니, 입술을 꾹 깨물고 뛰어가 버렸다.'),
        mingu('…….'),
      ),
    ],
  },
];
