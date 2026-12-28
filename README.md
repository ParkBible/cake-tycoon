# 케이크타이쿤

부상으로 은퇴한 전직 격투기 선수 민구가 어울리지 않게 공주풍인 케이크 가게를 운영하는 타임 매니지먼트 게임.

- 기획과 일정: [PLAN.md](PLAN.md) (지금 공개된 게임), [PLAN2.md](PLAN2.md) (다음 판)
- 그림 스타일 가이드: [art/README.md](art/README.md)
- 코딩 규칙: [CODING_STANDARDS.md](CODING_STANDARDS.md)

## 실행

Node 26 이상이 필요하다.

```sh
npm install
npm run dev        # 개발 서버
npm test           # 게임 규칙 테스트
npm run lint       # 코드 검사
npm run build      # dist/에 배포용 파일 만들기
npm run screenshot # 헤드리스 Chromium으로 게임 화면 찍기 (screenshots/)
npm run screenshot -- --device "iPhone 15 Pro landscape"  # 휴대폰 화면·터치 흉내 (세로는 "iPhone 15 Pro")
npm run art        # art/ 그림을 PNG로 (dev·build·screenshot 전에 자동으로도 돈다)
npm run check:music # 곡과 효과음이 깨지거나 안 들리는지, 곡이 귀를 찌르는지 점검
```

개발 서버 주소 뒤에 붙일 수 있는 것:

- `?seed=1`: 손님과 주문이 매번 똑같이 나온다
- `?debug=1`: 하루 장사 화면에서 1·2·4 배속, E로 마감까지 건너뛰기. 상점에서 돈 +500
- 둘 다 쓰려면 `?seed=1&debug=1`
- `?scene=dayselect`, `?scene=shop`, `?scene=storylist`, `?scene=shopname`: 날짜 고르기, 상점, 이야기 목록, 가게 이름 짓기(이미 지었으면 바꾸기)를 바로 열기
- `?scene=alley`: 만드는 중인 다음 판. 사흘 동안 저녁마다 번 돈으로 가게를 키우며 해 볼 수 있고, 창을 닫아도 이어서 할 수 있다. 지금 판의 기록은 건드리지 않는다
- `?scene=alley&day=3`: 다음 판을 그날 아침부터 구경한다 (1~3). 하던 기록을 덮어쓰지 않게 저장하지 않는다. 뒤에 `&stars=3`을 더 붙이면 전날 별을 그만큼(0~3) 딴 아침이 된다
- `?scene=gallery`: 그림 모아보기 (누르면 다음 장)
- `?scene=jukebox`: 음악과 효과음 듣기 (콤보와 말소리는 누를 때마다 높이가 바뀐다)

## 배포

`main`에 푸시하면 GitHub Actions가 검사·빌드한 뒤 GitHub Pages에 올린다.
처음 한 번은 GitHub 저장소 Settings → Pages → Source를 **GitHub Actions**로 바꿔야 한다.
