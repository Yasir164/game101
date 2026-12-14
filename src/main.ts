import { AUTO, Game, Scale } from 'phaser';
import { BattleScene } from './scenes/BattleScene';
import { DialogueScene } from './scenes/DialogueScene';
import { HEIGHT, WIDTH } from './scenes/style';
import { TitleScene } from './scenes/TitleScene';

new Game({
  type: AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#141828',
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [TitleScene, DialogueScene, BattleScene],
});
