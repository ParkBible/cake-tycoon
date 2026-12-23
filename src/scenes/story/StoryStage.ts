import Phaser from 'phaser';
import { STORY_STAGE_SCALE } from '../../config';
import { RAIN_FRAMES } from '../../data/rain';
import type { Actor, StoryCut } from '../../data/story';
import { decorationsAt } from '../../data/upgrades';
import { SPRITE_KEYS } from '../../ui/sprites';
import { DECOR_PLACES, FURNITURE, SPOTS, type Place } from './stageLayout';

/** 1초에 넘기는 비 그림 수 */
const RAIN_FRAME_RATE = 15;

function spriteOf(actor: Actor): string {
  switch (actor.person) {
    case 'mingu':
      return SPRITE_KEYS.mingu(actor.pose);
    case 'saemi':
      return SPRITE_KEYS.saemi(actor.pose);
    case 'daon':
      return SPRITE_KEYS.daon(actor.pose);
  }
}

/** 이야기 장면의 배경과 사람과 물건. 장면이 바뀔 때마다 통째로 다시 놓는다 */
export class StoryStage extends Phaser.GameObjects.Container {
  private readonly decorLevel: number;

  /** decorLevel은 지금까지 산 꾸미기 단계. 이야기 속 가게에도 산 만큼 놓인다 */
  constructor(scene: Phaser.Scene, decorLevel: number) {
    super(scene);
    this.decorLevel = decorLevel;
    this.setScale(STORY_STAGE_SCALE);
  }

  show({ backdrop, actors, cake }: Pick<StoryCut, 'backdrop' | 'actors' | 'cake'>): void {
    const { table, cakePlace, isDecorated } = FURNITURE[backdrop];
    const people = actors.map((actor) => ({ key: spriteOf(actor), spot: SPOTS[actor.spot] }));
    const seated = people.filter(({ spot }) => spot.isBehindTable);
    const standing = people.filter(({ spot }) => !spot.isBehindTable);

    this.removeAll(true);
    this.add(
      new Phaser.GameObjects.Image(this.scene, 0, 0, SPRITE_KEYS.stageBackdrop(backdrop)).setOrigin(
        0,
      ),
    );
    if (backdrop === 'rainy-night') this.addRain();

    // 뒤에 있는 것부터 놓는다
    if (isDecorated) {
      for (const decoration of decorationsAt(this.decorLevel)) {
        this.put(SPRITE_KEYS.decoration(decoration), DECOR_PLACES[decoration]);
      }
    }
    for (const { key, spot } of seated) this.put(key, spot);
    if (table) this.put(SPRITE_KEYS.stageTable, table);
    if (cake && cakePlace) this.put(SPRITE_KEYS.lemonCake(cake), cakePlace);
    for (const { key, spot } of standing) this.put(key, spot);
  }

  /** 배경 창밖에 내리는 비. 창 앞에 있는 것에 가리게 배경 바로 위에 얹는다 */
  private addRain(): void {
    const frames = RAIN_FRAMES.map((frame) => ({ key: SPRITE_KEYS.stageRain(frame) }));
    const rain = new Phaser.GameObjects.Sprite(this.scene, 0, 0, SPRITE_KEYS.stageRain(1));
    this.add(rain.setOrigin(0));
    rain.anims.create({ key: 'fall', frames, frameRate: RAIN_FRAME_RATE, repeat: -1 });
    rain.play('fall');
  }

  private put(key: string, { centerX, bottom }: Place): void {
    const image = new Phaser.GameObjects.Image(this.scene, centerX, bottom, key);
    this.add(image.setOrigin(0.5, 1));
  }
}
