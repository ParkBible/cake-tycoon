import { LEMON_CAKE } from '../music/lemonCake';
import { LONELY } from '../music/lonely';
import { MENU } from '../music/menu';
import { SMILE } from '../music/smile';
import {
  chan,
  duchil,
  hangyeol,
  mingu,
  narrate,
  ring,
  saemi,
  sanggu,
  type Actor,
  type StoryCut,
} from '../story';

// 문을 닫은 뒤의 짧은 이야기. 내일 아침이 궁금해지는 말로 끝낸다.
// 엔딩의 반전 때문에 새미는 말을 돌리기는 해도 거짓말은 하지 않는다 (PLAN2.md 4장)

const AFTER_WORK: readonly Actor[] = [
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'saemi', pose: 'stand', spot: 'door' },
];
const GANG_VISIT: readonly Actor[] = [
  { person: 'saemi', pose: 'stand', spot: 'opposite-seat' },
  { person: 'mingu', pose: 'stand', spot: 'greeting' },
  { person: 'sanggu', pose: 'stand', spot: 'entry-front' },
  { person: 'duchil', pose: 'stand', spot: 'entry-middle' },
  { person: 'chan', pose: 'stand', spot: 'entry-back' },
];
/** 웃는 얼굴의 손님이 문 앞에 서 있다가, 탁자로 와서 예약해 둔 창가 자리를 본다 */
const LATE_GUEST_AT_DOOR: readonly Actor[] = [
  { person: 'saemi', pose: 'stand', spot: 'opposite-seat' },
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'hangyeol', pose: 'stand', spot: 'door' },
];
const LATE_GUEST_AT_TABLE: readonly Actor[] = [
  { person: 'saemi', pose: 'stand', spot: 'opposite-seat' },
  { person: 'hangyeol', pose: 'stand', spot: 'beside-table' },
  { person: 'mingu', pose: 'stand', spot: 'entry-middle' },
];
const OUTSIDE_AT_NIGHT: readonly Actor[] = [{ person: 'hangyeol', pose: 'stand', spot: 'left' }];

/** 창가 자리에 "예약" 종이가 서 있는 장면들. 다음 날부터는 적지 않아도 늘 서 있다 */
const withCard = (cuts: readonly StoryCut[]): readonly StoryCut[] =>
  cuts.map((cut) => ({ ...cut, hasCard: true }));

/** 1일차부터 차례로 */
export const EVENINGS: readonly (readonly StoryCut[])[] = [
  [
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: null,
      music: LEMON_CAKE,
      lines: [
        saemi('첫날부터 고생했어! 손님들이 나가면서 뭐라고 했는지 알아?', 'laugh'),
        mingu('…무섭다고?'),
        saemi('"사장님은 무서운데 케이크는 다정하다"래.', 'laugh'),
        mingu('…….', 'surprised'),
        saemi('아 참, 이거 너한테 온 거야.'),
        narrate('삐뚤빼뚤한 글씨가 적힌 엽서였다.'),
        narrate('"아저씨, 가게 다 지었어? 분홍색이야? 창문 옆에 앉을 데도 있어?" — 다온'),
        narrate('민구의 입꼬리가 아주 조금 올라갔다.'),
      ],
    },
    ...withCard([
      {
        backdrop: 'shop-evening',
        actors: AFTER_WORK,
        cake: null,
        music: LEMON_CAKE,
        lines: [
          narrate('민구는 창가 자리에 "예약"이라고 쓴 종이를 세워 두었다.'),
          saemi('거기 제일 좋은 자리인데. 손님 안 받아?'),
          mingu('주인 있는 자리다.'),
        ],
      },
      {
        backdrop: 'shop-evening',
        actors: AFTER_WORK,
        cake: null,
        music: MENU,
        lines: [
          saemi('참, 아침에 그 모자 거꾸로 쓴 애, 낮에 손님인 척 앉아 있더라?'),
          mingu('…봤다.'),
          saemi('케이크값 떼먹으려고 온 거지? 간도 크다, 진짜.', 'worried'),
          narrate('그때 문틈으로 쪽지 하나가 스르륵 들어왔다.'),
          narrate('"자리새를 안 내면 가만두지 안켔다! — 상구파"'),
          saemi('…맞춤법부터 가만두면 안 되겠는데.'),
          mingu('그 모자 쓴 녀석이네.'),
          saemi('괜찮을까? 형님한테 다 이른다고 했잖아.', 'worried'),
          mingu('…반죽은 새벽에 해 둬야겠다.'),
          saemi('싸울 준비가 아니라 반죽 준비를 하는구나, 너는.', 'laugh'),
        ],
      },
      {
        backdrop: 'shop-evening',
        actors: LATE_GUEST_AT_DOOR,
        cake: null,
        music: SMILE,
        lines: [
          ring('문을 잠그려는데 종이 울렸다. 하얀 양복을 입은 남자가 웃고 있었다.'),
          hangyeol('아직 되나요? 지나가다 가게가 너무 예뻐서요.'),
          saemi('그럼요! 딱 한 조각 남았어요!', 'laugh'),
        ],
      },
      {
        backdrop: 'shop-evening',
        actors: LATE_GUEST_AT_TABLE,
        cake: null,
        music: SMILE,
        lines: [
          narrate('남자는 딱 한 입만 먹고 포크를 가지런히 내려놓았다.'),
          hangyeol('맛있네요. 정말로요.'),
          mingu('…남기셨습니다.'),
          hangyeol('한 입이면 알거든요. 접시 치워 주시겠어요? 끝난 건 빨리 치워야죠.'),
          hangyeol('실은 저도 케이크 일을 합니다.'),
          narrate('남자가 명함을 내밀었다. 동그란 얼굴 그림이 활짝 웃고 있었다.'),
          hangyeol('방긋 케이크의 한결입니다. 이름처럼 한결같이 웃는 게 제 일이죠.'),
          hangyeol('저 창가는 예약이네요? 제일 좋은 자리인데.'),
          mingu('주인 있는 자리입니다.'),
          hangyeol('아깝네요. 자리는 돈 내는 사람 건데. …하하, 농담이에요.'),
          hangyeol('참 예쁜 가게예요. 오래 보면 좋을 텐데.'),
        ],
      },
      {
        backdrop: 'shop-evening',
        actors: AFTER_WORK,
        cake: null,
        music: MENU,
        lines: [
          ring('남자는 문을 나설 때까지 웃는 눈 그대로였다.'),
          saemi('와, 친절한 분이다! 상구파랑은 완전 다르네!', 'laugh'),
          mingu('…나는 상구파가 낫다.'),
          saemi('뭐? 왜?'),
          mingu('링에서는 웃는 놈이 제일 무섭다. 언제 칠지 안 보이거든.'),
          saemi('손님한테 그런 말 하면 못써!', 'worried'),
        ],
      },
      {
        backdrop: 'shop-evening',
        actors: AFTER_WORK,
        cake: null,
        music: SMILE,
        lines: [narrate('탁자 위의 명함이 계속 웃고 있었다.')],
      },
    ]),
  ],
  [
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: null,
      music: MENU,
      lines: [
        saemi('오늘 골목에 떡이 한 바퀴 돌았대! 어제 그 방긋 케이크 분이 인사를 왔다나 봐.'),
        mingu('…우리는?'),
        saemi('…어? 그러고 보니 우리만 못 받았네. 깜빡하셨나?'),
        mingu('아침에 만났다. 짐 들어 드린 할머니가 그 사람을 보고 내 소매를 붙들었다.'),
        saemi('에이, 할머니가 낯을 가리셨나 보다. 그렇게 친절한 분인데.'),
        saemi('아, 덕배 아저씨가 그러는데, 보리는 그분을 보고 트럭 밑에 숨었대. 웃기지?', 'laugh'),
        mingu('…짖지도 않고?'),
        saemi('응, 한 번도! 너한테는 보자마자 짖었는데. …어라?'),
        mingu('…….'),
      ],
    },
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: null,
      music: MENU,
      lines: [
        saemi('아, 그리고 낮에 그 덩치 큰 사람, 아무것도 안 시키고 앉아만 있더라.', 'worried'),
        saemi('근데 배에서 천둥소리가 나던데?'),
        mingu('…아침에도 났다.'),
        saemi('아침? …너 또 싸웠다며! 덕배 아저씨가 온 동네에 말하고 다니던데?', 'worried'),
        mingu('싸움 아니다. 딱밤이다.'),
        saemi('달걀 서른 알을 안고 싸웠다며!', 'worried'),
        mingu('한 알도 안 깨졌다.'),
        saemi('달걀 말고 너! 무릎은? 괜찮은 거지?', 'worried'),
        mingu('…괜찮다.'),
        narrate('민구는 앞치마로 무릎을 슬쩍 가렸다.'),
        saemi('…얼음 가져올 테니까 앉아 있어. 꼭 앉아 있어!', 'worried'),
      ],
    },
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: 'loaf',
      music: MENU,
      lines: [
        narrate('새미가 얼음을 들고 돌아왔을 때, 민구는 앉아 있지 않았다.'),
        saemi('앉아 있으랬더니 그새 뭐 구웠어? …어, 레몬 케이크다!', 'laugh'),
        mingu('병실에서 먹은 그거. 똑같이 만들어 보려고.'),
        saemi('그날 너 레몬이 셔서 운다고 했잖아.', 'laugh'),
        mingu('…진짜 셨다.'),
      ],
    },
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: 'bitten',
      music: LONELY,
      lines: [
        narrate('한 입 먹은 민구가 포크를 내려놓았다.'),
        mingu('…이 맛이 아니다.'),
        saemi('난 맛있는데?'),
        mingu('맛은 있다. 근데 그건… 더 오래된 맛이었어.'),
        narrate('주머니에서 아침에 받은 레몬 사탕 껍질이 바스락거렸다.'),
        narrate('"그러니 냄새가 날아가지." 문득 할머니의 말이 떠올랐다.'),
        mingu('…버터부터 바꿔 볼까.'),
      ],
    },
  ],
  [
    {
      backdrop: 'shop-evening',
      actors: GANG_VISIT,
      cake: null,
      music: MENU,
      lines: [
        ring('문을 닫으려는데 종이 울렸다. 세 사람이 쭈뼛쭈뼛 들어왔다.'),
        saemi('또 상구파야?! 낮에도 왔으면서…!', 'worried'),
        sanggu('크흠. 오, 오해하지 마라. 그냥 지나가다 들른 거다.'),
        duchil('…형님이 가게 앞을 세 바퀴 돌았다.'),
        sanggu('두칠아!!', 'stirred'),
        chan('덕배 아저씨한테 받은 돈이요. 아까 다 돌려주고 왔어요.'),
        chan('…케이크값 떼먹으려던 것도, 죄송해요.'),
        mingu('…그래.'),
        narrate('꼬르르르륵. 이번에는 셋 모두에게서 났다.'),
        mingu('…먹고 가.'),
      ],
    },
    {
      backdrop: 'shop-evening',
      actors: GANG_VISIT,
      cake: 'loaf',
      music: LEMON_CAKE,
      lines: [
        duchil('…….', 'stirred'),
        duchil('…맛있다.', 'stirred'),
        chan('형님? 형님, 울어요?', 'stirred'),
        sanggu('누, 누가 운다고 그래! 레몬이 셔서 그런 거다!', 'stirred'),
        saemi('…어디서 많이 듣던 말인데?', 'laugh'),
        mingu('…….'),
        sanggu('이, 이 빚은 꼭 갚는다! 외상이다, 외상!', 'stirred'),
        mingu('그럼 내일부터 덕배 아저씨 상자를 날라. 그게 케이크값이다.'),
        sanggu('…네, 형님.'),
        saemi('방금 형님이라고 했어!', 'laugh'),
        mingu('형님 아니다. 사장이다.'),
      ],
    },
    {
      backdrop: 'shop-evening',
      actors: AFTER_WORK,
      cake: null,
      music: LEMON_CAKE,
      lines: [
        narrate('셋이 돌아가고, 새미가 선반에서 무언가를 꺼내 왔다.'),
        saemi('짠. 병실에서 먹은 그 케이크 상자야. 내가 안 버리고 뒀지.', 'laugh'),
        narrate('낡은 상자 뚜껑에 작은 종이 하나 그려져 있었다.'),
        mingu('가게 이름은 없네.'),
        saemi('…응. 종 그림뿐이야. 잘 봐 봐. 어디서 본 것 같지 않아?'),
        mingu('종….'),
        narrate('그러고 보니 골목 어딘가에서 본 것도 같았다.'),
      ],
    },
    {
      backdrop: 'night-street',
      actors: OUTSIDE_AT_NIGHT,
      cake: null,
      music: SMILE,
      lines: [
        narrate('그 시각, 불 켜진 분홍 가게 앞에 까만 차 한 대가 아까부터 서 있었다.'),
        hangyeol('상구파라는 분들도 저기서 케이크를 먹고 울던데요.'),
        narrate('차 안에서 종이 넘기는 소리가 났다. "네, 대표님. 빵집은 곧 정리됩니다."'),
        hangyeol('빵집 정리하고, 찻집 정리하고, 과일 트럭도 치우고.'),
        hangyeol('끝난 건 빨리 치워야죠. 여기가 전부 방긋 케이크가 되면 얼마나 예쁘겠어요.'),
      ],
    },
    {
      backdrop: 'night-street',
      actors: OUTSIDE_AT_NIGHT,
      cake: null,
      music: null,
      lines: [
        narrate('남자가 흥얼거리던 콧노래가 뚝 그쳤다.'),
        hangyeol('그런데 곤란하네요. 다 끝난 골목이 왜 살아나고 있죠?', 'stirred'),
        hangyeol('저 분홍 가게부터 치웁시다.', 'stirred'),
      ],
    },
  ],
];

/** 저녁 이야기가 끝나고 내일을 알리는 한 줄. 1일차부터 차례로 */
export const TOMORROW_LINES: readonly string[] = [
  '내일은 짐이 무거운 할머니가, 그리고 어쩌면 상구파가 또 올 것 같다.',
  '내일은 상구라는 녀석이 직접 온다. 누가 민구를 알아볼지도 모른다.',
  '내일은 골목 끝까지 걸어가 종 그림을 찾아보자. 누가 먼저 치워 버리기 전에.',
];
