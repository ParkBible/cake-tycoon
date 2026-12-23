# 코딩 규칙

케이크타이쿤 코드 리뷰 기준. PR 전 `/review:review`가 이 문서를 기준으로 본다.
전체 설계는 `PLAN.md` 4장 참고.

---

## 1. 구조

### 1-1. 게임 규칙과 화면을 나눈다
- `src/core/`(게임 규칙)와 `src/data/`(밸런스 수치)는 **Phaser를 import하지 않는다**. ESLint가 막는다
- `src/scenes/`는 `core/`의 상태를 읽어서 그리고, 입력이 들어오면 `core/` 함수를 부르기만 한다
- 점수 계산, 시간 판정, 주문 비교 같은 **게임 규칙을 scene에 쓰지 않는다**. 규칙이 scene에 있으면 테스트도 시뮬레이션도 못 한다

### 1-2. 시간
- `core/`는 `update(dtMs)`로만 시간을 받는다
- `core/`에서 `Date.now()`, `performance.now()`, `setTimeout`, `setInterval`을 쓰지 않는다 (`setTimeout`·`setInterval`은 ESLint가 막는다)
- 시간 단위는 밀리초(ms)로 통일한다. 변수 이름에 단위를 붙인다 (`bakeMs`, `durationSec`처럼 ms가 아니면 꼭 표시)

### 1-3. 랜덤
- `core/`에서 `Math.random()`을 쓰지 않는다 (ESLint가 막는다). 시드를 넣는 랜덤(`core/rng.ts`)을 인자로 받는다
- 같은 시드와 같은 입력이면 항상 같은 결과가 나와야 한다

### 1-4. 수치는 data/에
- 굽는 시간, 인내심, 가격, 목표 금액 같은 **밸런스 수치는 `src/data/`에만** 둔다
- `core/`와 `scenes/`에 밸런스 수치를 숫자로 바로 쓰지 않는다
- 화면 배치 좌표는 scene에 둬도 되지만, 이름 붙은 상수로 뺀다 (`const OVEN_X = 48`)

### 1-5. 저장 형식
- `SaveData`의 모양이 바뀌면 `version`을 올리고, 예전 버전을 새 버전으로 바꾸는 코드와 테스트를 같이 넣는다
- 예전 저장 파일을 불러오다 실패해도 게임이 멈추면 안 된다

---

## 2. 픽셀 아트

- 기준 해상도는 가로 화면 640×360, 세로 화면 360×640 두 가지다. 숫자로 쓰지 말고 `screenSizeOf(scene)`(`src/ui/screen.ts`)으로 얻는다. 개발용 화면은 늘 가로로만 떠서 `SCREEN_SIZES.wide`를 쓴다
- 두 화면의 배치가 다르면 화면 파일 위쪽에 `LAYOUTS: Record<ScreenShape, …>`로 나란히 적고, `create`에서 `screenShapeOf(scene)`로 하나를 고른다. 화면을 돌리면 화면을 새로 만들기 때문에 떠 있는 동안 바뀌는 경우는 생각하지 않아도 된다
- 게임 오브젝트의 위치와 크기는 **정수 픽셀**로 둔다. 반 픽셀에 놓이면 흐려지거나 떨린다
- 글자는 **`PixelText`(`src/ui/PixelText.ts`)로만** 만든다. Phaser 기본 `Text`를 그대로 쓰면 브라우저가 가장자리를 번지게 그려서 픽셀이 흐려진다
- 글자 크기는 12px 고정이다. 크게 쓸 때는 글자 크기를 바꾸지 않고 `scale`을 정수로 준다
- 캔버스 밖 HTML로 띄우는 글자(가게 이름 입력칸 등)는 `font-size`를 12px의 정수 배(24px …)로만 쓴다
- 그림은 `art/`의 원본을 고쳐서 `npm run art`로 다시 만든다. `src/assets/generated/`의 PNG는 만들어지는 결과물이라 git에 올리지 않고 직접 고치지도 않는다
- 그림은 `art/README.md`의 스타일 가이드를 따른다. 색은 `art/ramps.ts`(사람과 배경)와 `art/palette.ts`(케이크, 재료, 로고, 버튼, 글자)에 있는 것만 쓴다
- `art/`와 `scripts/`는 Node가 TypeScript를 바로 읽는다. 그래서 타입만 지우면 돌아가는 문법만 쓰고(enum·생성자 매개변수 속성 금지), import 경로에 `.ts`를 붙인다

---

## 3. TypeScript

- `strict` 기준. `any`를 쓰지 않는다. 어쩔 수 없으면 바로 위에 이유를 주석으로 적는다
- `as` 타입 단언은 최소한으로. 외부 데이터(저장 파일 등)는 검사한 뒤 타입을 좁힌다
- `enum` 대신 문자열 유니언 + `as const`를 쓴다 (`type SheetId = 'vanilla' | 'choco' | 'matcha'`)
- `!` (null 아님 단언)을 쓰지 않는다. 없을 수 있으면 처리하고, 없을 수 없으면 구조를 바꾼다

---

## 4. 이름

| 대상 | 규칙 | 예 |
|---|---|---|
| `core/`·`data/` 파일 | camelCase (클래스를 내보내도) | `oven.ts`, `day.ts` → `class Day` |
| `ui/`·`scenes/`의 클래스 파일 | 클래스 이름 그대로 PascalCase | `PixelText.ts` → `class PixelText`, `KitchenView.ts` |
| 그 밖의 함수·상수 모음 | camelCase | `zoom.ts`, `layout.ts` |
| Scene 파일과 클래스 | PascalCase + `Scene` | `GameScene.ts` → `class GameScene` |
| 상수 (그림·곡 데이터 포함) | UPPER_SNAKE_CASE | `SAVE_KEY`, `BLINK_MS`, `SAEMI`, `SHOP_DAY` |
| 데이터 ID | 소문자 kebab 또는 한 단어 | `'vanilla'`, `'hasty'`, `'shop-day'` |
| 테스트 | 대상 경로를 `tests/` 아래에 그대로. 여러 파일을 묶어 보는 시뮬레이션은 확인하려는 쪽 폴더에 둔다 | `src/core/oven.ts` → `tests/core/oven.test.ts`, 날짜별 밸런스 → `tests/data/balance.test.ts` |

---

## 5. 테스트

- `core/`에 함수를 추가하거나 바꾸면 테스트를 같이 올린다
- 버그를 고칠 때는 그 버그를 재현하는 테스트를 먼저 쓴다
- 테스트 이름은 한국어로, 무엇을 확인하는지 문장으로 쓴다 (`'다 구운 뒤 6초가 지나면 탄다'`)
- 화면(scene)은 테스트하지 않는다. 대신 규칙을 `core/`로 빼서 테스트한다

---

## 6. 주석

- **왜** 그렇게 했는지를 적는다. 코드를 읽으면 알 수 있는 **무엇**은 적지 않는다
- 한국어로 쓴다
- 임시로 해 둔 것은 언제 바꿀지 적는다 (`// 임시 색. M2 시험판에서 팔레트가 정해지면 바꾼다`)

---

## 7. PR 올리기 전

- [ ] `npm run lint` 통과
- [ ] `npm run format:check` 통과
- [ ] `npm test` 통과
- [ ] `npm run build` 통과
- [ ] 화면이 바뀌었으면 `npm run screenshot`으로 찍어서 확인
- [ ] 커밋 메시지는 Conventional Commits (`feat:`, `fix:`, `chore:` …)

---

## 8. 흔한 실수 (리뷰에서 특히 볼 것)

- scene 안에서 `if (patience <= 0)` 같은 게임 규칙을 판단한다 → `core/`로 옮긴다
- `this.time.delayedCall`로 게임 규칙의 시간을 잰다 → `core/`의 `update(dt)`로 옮긴다. 연출용 지연은 괜찮다
- 밸런스 수치를 코드에 숫자로 쓴다 → `data/`로 옮긴다
- `this.add.text`로 글자를 만든다 → `PixelText`로 바꾼다
- 큰 글자를 `fontSize`로 키운다 → 12px로 두고 `scale`을 정수로 준다
- 위치 계산에서 `/ 2`로 반 픽셀이 생기는데 그대로 둔다 → `Math.round` 하거나 `roundPixels`에 맡긴 걸 확인한다
