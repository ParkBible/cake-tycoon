import galmuri11Url from 'galmuri/dist/Galmuri11.woff2?url';
import Phaser from 'phaser';
import { gameAudio } from './audio/gameAudio';
import { FONT_FAMILY, SCREEN_SIZES, type ScreenShape, type Size } from './config';
import { readStartScene } from './debug/urlOptions';
import { isOnlyShorter, pickShapeBehindKeyboard } from './display/keyboardResize';
import { pickScreenShape } from './display/screenShape';
import { touchQuery } from './display/touchDevice';
import { computeZoom } from './display/zoom';
import { AlleyEndScene } from './scenes/AlleyEndScene';
import { AlleyScene } from './scenes/AlleyScene';
import { DaySelectScene } from './scenes/DaySelectScene';
import { EveningScene } from './scenes/EveningScene';
import { EveningShopScene } from './scenes/EveningShopScene';
import { GalleryScene } from './scenes/GalleryScene';
import { GameScene } from './scenes/GameScene';
import { JukeboxScene } from './scenes/JukeboxScene';
import { PreloadScene } from './scenes/PreloadScene';
import { ResultScene } from './scenes/ResultScene';
import { ShopNameScene } from './scenes/ShopNameScene';
import { ShopScene } from './scenes/ShopScene';
import { SoundSettingsScene } from './scenes/SoundSettingsScene';
import { StoryListScene } from './scenes/StoryListScene';
import { StoryScene } from './scenes/StoryScene';
import { TitleScene } from './scenes/TitleScene';
import { rebuildScenes } from './scenes/navigation';
import { settingsStore } from './storage/settingsStore';
import { isTypingInto } from './ui/TextInput';

// Phaser는 글자를 캔버스에 한 번 그려 두고 쓰기 때문에, 폰트를 다 받은 뒤에 게임을 시작해야 한다
const font = new FontFace(FONT_FAMILY, `url(${galmuri11Url})`);
document.fonts.add(await font.load());

type SceneList = Readonly<Record<string, new () => Phaser.Scene>>;

/** 개발용 화면. 가로 배치만 있어서 창이 세로로 길어도 가로로 연다 */
const DEV_SCENES: SceneList = {
  Gallery: GalleryScene,
  Jukebox: JukeboxScene,
};

/** 화면 이름 → 화면. 여기에 더하면 ?scene=이름 으로 바로 열 수 있다 */
const SCENES: SceneList = {
  ...DEV_SCENES,
  Title: TitleScene,
  DaySelect: DaySelectScene,
  Game: GameScene,
  Result: ResultScene,
  Shop: ShopScene,
  ShopName: ShopNameScene,
  Story: StoryScene,
  StoryList: StoryListScene,
  // 만드는 중인 2판. 주소에 ?scene=alley를 붙여야만 열린다 (PLAN2.md 7장)
  Alley: AlleyScene,
  EveningShop: EveningShopScene,
  Evening: EveningScene,
  AlleyEnd: AlleyEndScene,
  // 다른 화면 위에 띄우니 마지막에 둔다. Phaser는 이 순서대로 겹쳐 그린다
  SoundSettings: SoundSettingsScene,
};

/** 그림을 다 불러온 뒤 처음 열 화면. 주소에는 소문자로 쓰기 쉽게 대소문자를 가리지 않는다 (?scene=gallery → Gallery) */
function firstSceneKey(requested: string | null): string {
  const keys = Object.keys(SCENES);
  return keys.find((key) => key.toLowerCase() === requested?.toLowerCase()) ?? 'Title';
}

const firstScene = firstSceneKey(readStartScene());

const viewSize = (): Size => ({ width: window.innerWidth, height: window.innerHeight });

/** 글자를 다 친 뒤 휴대폰 키보드가 다 내려가기까지 넉넉히 잡은 시간 */
const KEYBOARD_CLOSE_MS = 1000;
let keyboardCloseTimer: number | null = null;

function isKeyboardUp(): boolean {
  if (!touchQuery.matches) return false;
  return isTypingInto(document.activeElement) || keyboardCloseTimer !== null;
}

function pickShape(view: Size): ScreenShape {
  if (firstScene in DEV_SCENES) return 'wide';
  return isKeyboardUp()
    ? pickShapeBehindKeyboard(fittedView, view, fittedShape)
    : pickScreenShape(view);
}

/** 마지막으로 화면을 맞춘 창 크기와 그때 고른 배치 */
let fittedView = viewSize();
let fittedShape = pickShape(fittedView);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  ...SCREEN_SIZES[fittedShape],
  backgroundColor: '#1c1220',
  pixelArt: true,
  roundPixels: true,
  scale: {
    // 배치와 배율은 Phaser에 맡기지 않고 fitToWindow에서 직접 정한다 (display/)
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // 가게 이름 입력창(ui/TextInput.ts)을 캔버스 위에 올릴 자리
  dom: { createContainer: true },
  // 소리는 Phaser를 거치지 않고 직접 낸다 (audio/gameAudio.ts)
  audio: { noAudio: true },
  // Phaser는 목록의 첫 화면부터 연다
  scene: [new PreloadScene(firstScene), ...Object.values(SCENES)],
});

/** 창 모양이 바뀌면 배치를 바꾸고, 창에 맞는 크기로 키운다 */
function fitToWindow(): void {
  const view = viewSize();
  if (isKeyboardUp() && isOnlyShorter(fittedView, view)) return;
  fittedShape = pickShape(view);
  fittedView = view;
  // 창을 따라 줄어들게 두면, 키보드가 올라올 때 Phaser가 게임을 다시 가운데로 옮겨서 입력창이 화면 밖으로 나간다
  document.getElementById('game')?.style.setProperty('height', `${view.height}px`);

  const { width, height } = SCREEN_SIZES[fittedShape];
  const isTurned = width !== game.scale.width;
  if (isTurned) game.scale.setGameSize(width, height);
  game.scale.setZoom(
    computeZoom({
      viewWidth: view.width,
      viewHeight: view.height,
      devicePixelRatio: window.devicePixelRatio,
      gameWidth: width,
      gameHeight: height,
      isTouchDevice: touchQuery.matches,
    }),
  );
  if (isTurned) rebuildScenes(game);
}

/** 키보드가 떠 있다고 보고 넘긴 크기 변화가 있을 수 있어서, 키보드가 내려간 뒤에 한 번 더 맞춘다 */
function fitAfterKeyboardCloses(): void {
  if (keyboardCloseTimer !== null) window.clearTimeout(keyboardCloseTimer);
  keyboardCloseTimer = window.setTimeout(() => {
    keyboardCloseTimer = null;
    fitToWindow();
  }, KEYBOARD_CLOSE_MS);
}

/** 다른 탭에 가 있으면 브라우저가 게임은 멈춰 주지만 소리는 그대로 두어서 직접 멈춘다 */
function muteWhileHidden(): void {
  gameAudio.setHeld(document.hidden);
}

game.events.once(Phaser.Core.Events.READY, fitToWindow);
window.addEventListener('resize', fitToWindow);
document.addEventListener('focusout', fitAfterKeyboardCloses);

gameAudio.setVolumes(settingsStore.sound);
muteWhileHidden();
document.addEventListener('visibilitychange', muteWhileHidden);
// 브라우저마다 소리를 켜 주는 순간이 달라서(누를 때, 뗄 때) 다 듣는다.
// 켜진 뒤에도 전화 같은 일로 소리가 멎을 수 있으니 계속 듣는다.
// Phaser가 버튼을 처리하기 전에 켜져 있어야 첫 버튼 소리부터 나므로 capture로 먼저 받는다
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, () => gameAudio.unlock(), { capture: true });
}
