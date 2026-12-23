import galmuri11Url from 'galmuri/dist/Galmuri11.woff2?url';
import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from './config';
import { readStartScene } from './debug/urlOptions';
import { touchQuery } from './display/touchDevice';
import { computeZoom } from './display/zoom';
import { DaySelectScene } from './scenes/DaySelectScene';
import { GalleryScene } from './scenes/GalleryScene';
import { GameScene } from './scenes/GameScene';
import { JukeboxScene } from './scenes/JukeboxScene';
import { ResultScene } from './scenes/ResultScene';
import { ShopNameScene } from './scenes/ShopNameScene';
import { ShopScene } from './scenes/ShopScene';
import { StoryListScene } from './scenes/StoryListScene';
import { StoryScene } from './scenes/StoryScene';
import { TitleScene } from './scenes/TitleScene';

// Phaser는 글자를 캔버스에 한 번 그려 두고 쓰기 때문에, 폰트를 다 받은 뒤에 게임을 시작해야 한다
const font = new FontFace(FONT_FAMILY, `url(${galmuri11Url})`);
document.fonts.add(await font.load());

/** 장면 이름 → 장면. 개발용 화면을 늘릴 때는 여기에만 더하면 ?scene=이름 으로 열 수 있다 */
const SCENES: Readonly<Record<string, new () => Phaser.Scene>> = {
  Title: TitleScene,
  DaySelect: DaySelectScene,
  Game: GameScene,
  Result: ResultScene,
  Shop: ShopScene,
  ShopName: ShopNameScene,
  Story: StoryScene,
  StoryList: StoryListScene,
  Gallery: GalleryScene,
  Jukebox: JukeboxScene,
};

/**
 * Phaser는 목록의 첫 장면부터 연다. 주소로 고른 장면이 있으면 맨 앞으로 옮긴다.
 * 주소에는 소문자로 쓰기 쉽게 대소문자를 가리지 않는다 (?scene=gallery → Gallery)
 */
function orderScenes(requested: string | null): (new () => Phaser.Scene)[] {
  const keys = Object.keys(SCENES);
  const start = keys.find((key) => key.toLowerCase() === requested?.toLowerCase());
  const ordered = start ? [start, ...keys.filter((key) => key !== start)] : keys;
  return ordered.flatMap((key) => SCENES[key] ?? []);
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#1c1220',
  pixelArt: true,
  roundPixels: true,
  scale: {
    // 배율은 Phaser에 맡기지 않고 fitToWindow에서 직접 정한다 (display/zoom.ts)
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // 가게 이름 입력창(ui/TextInput.ts)을 캔버스 위에 올릴 자리
  dom: { createContainer: true },
  scene: orderScenes(readStartScene()),
});

/** index.html이 '가로로 돌려 주세요' 안내를 띄우는 조건과 같다 */
const portraitTouchQuery = window.matchMedia('(orientation: portrait) and (pointer: coarse)');

function fitToWindow(): void {
  game.scale.setZoom(
    computeZoom({
      viewWidth: window.innerWidth,
      viewHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      gameWidth: GAME_WIDTH,
      gameHeight: GAME_HEIGHT,
      isTouchDevice: touchQuery.matches,
    }),
  );
}

/** 안내가 게임을 덮고 있는 동안 손님이 기다리다 떠나지 않게, 세로로 들면 멈추고 가로로 돌리면 이어 간다 */
function pauseWhilePortrait(): void {
  if (portraitTouchQuery.matches) game.pause();
  else game.resume();
}

game.events.once(Phaser.Core.Events.READY, () => {
  fitToWindow();
  pauseWhilePortrait();
});
window.addEventListener('resize', fitToWindow);
portraitTouchQuery.addEventListener('change', pauseWhilePortrait);
