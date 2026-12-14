import { Scene } from 'phaser';
import { CORIN } from '../data/corin';
import { PARTY } from '../data/party';
import { COLOURS, HEIGHT, pressOf, textStyle, WIDTH } from './style';

export class TitleScene extends Scene {
  constructor() {
    super('title');
  }

  create(): void {
    this.add
      .text(WIDTH / 2, HEIGHT / 2 - 40, 'The Last Lamplighter', {
        fontFamily: 'Georgia, serif',
        fontSize: '72px',
        color: COLOURS.highlight,
      })
      .setOrigin(0.5);
    this.add.text(WIDTH / 2, HEIGHT / 2 + 60, 'Press Enter to face Corin', textStyle(28)).setOrigin(0.5);

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (pressOf(event) === 'confirm') this.scene.start('battle', { heroes: PARTY, enemies: [CORIN] });
    });
  }
}
