import { AUTO, Game, Scale } from 'phaser';
import { TitleScene } from './scenes/TitleScene';

new Game({
  type: AUTO,
  parent: 'game',
  width: 640,
  height: 360,
  backgroundColor: '#141828',
  pixelArt: true,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [TitleScene],
});
