import { Scene } from 'phaser';

export class TitleScene extends Scene {
  constructor() {
    super('title');
  }

  create(): void {
    const { centerX, centerY } = this.cameras.main;
    this.add
      .text(centerX, centerY, 'The Last Lamplighter', {
        fontFamily: 'Georgia, serif',
        fontSize: '36px',
        color: '#ffd27a',
      })
      .setOrigin(0.5);
  }
}
