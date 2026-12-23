import Phaser from 'phaser';

/** art/에서 만든 그림 전부. 4KB보다 작은 그림은 Vite가 코드 안에 넣어서 따로 받지 않는다 */
const SPRITE_URLS = import.meta.glob<string>('../assets/generated/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** 맨 처음 열려서 그림을 다 불러온 뒤 첫 화면으로 넘어간다. 그 뒤로는 어느 화면이든 그림을 바로 쓴다 */
export class PreloadScene extends Phaser.Scene {
  constructor(private readonly firstSceneKey: string) {
    super('Preload');
  }

  preload(): void {
    for (const [path, url] of Object.entries(SPRITE_URLS)) {
      this.load.image(spriteKey(path), url);
    }
  }

  create(): void {
    // 스크린샷 도구(scripts/screenshot.ts)가 첫 화면이 열릴 때까지 기다리는 표시
    this.game.canvas.dataset.ready = 'true';
    this.scene.start(this.firstSceneKey);
  }
}

/** '../assets/generated/oven-on.png' → 'oven-on' */
function spriteKey(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1, -'.png'.length);
}
