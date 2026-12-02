import Phaser from 'phaser';
import {SurvivalScene} from './scenes/survival.ts';

new Phaser.Game({
  type: Phaser.CANVAS, parent:'game', backgroundColor:'#202b25',
  pixelArt:true, roundPixels:true, scene:[SurvivalScene],
  scale:{mode:Phaser.Scale.RESIZE, width:800, height:560}
});
