import { GameObjects, type Scene, type Types } from 'phaser';
import type { Fighter } from '../battle/types';
import { COLOURS, ELEMENT_FILLS, FILLS, textStyle } from './style';

const BAR_WIDTH = 200;

/** A labelled bar. Values above the maximum fill it and change its colour. */
class Bar {
  private readonly fill: GameObjects.Rectangle;
  private readonly text: GameObjects.Text;

  constructor(
    scene: Scene,
    parent: GameObjects.Container,
    y: number,
    private readonly label: string,
    private readonly max: number,
    private readonly colour: number,
  ) {
    const left = -BAR_WIDTH / 2;
    this.text = scene.add.text(left, y, '', textStyle(18, COLOURS.muted));
    const track = scene.add.rectangle(left, y + 26, BAR_WIDTH, 12, FILLS.track).setOrigin(0);
    this.fill = scene.add.rectangle(left, y + 26, BAR_WIDTH, 12, colour).setOrigin(0);
    parent.add([this.text, track, this.fill]);
    this.set(max);
  }

  set(value: number): void {
    this.text.setText(`${this.label} ${value} / ${this.max}`);
    this.fill.setFillStyle(value > this.max ? FILLS.hardened : this.colour);
    this.fill.setScale(Math.min(1, value / this.max), 1);
  }
}

/** One fighter: a shape for their element, a name and their bars. */
export class FighterView extends GameObjects.Container {
  private readonly shape: GameObjects.Shape;
  private readonly ring: GameObjects.Arc;
  private readonly marker: GameObjects.Text;
  private readonly health: Bar;
  private readonly resolve: Bar | null;

  constructor(scene: Scene, x: number, y: number, fighter: Fighter, startResolve: number | null) {
    super(scene, x, y);
    scene.add.existing(this);

    this.ring = scene.add.circle(0, 0, 66).setStrokeStyle(5, FILLS.guard).setVisible(false);
    this.shape = makeShape(scene, fighter);
    this.marker = scene.add.text(0, -84, 'Targeted', textStyle(20, COLOURS.danger)).setOrigin(0.5).setVisible(false);
    const name = scene.add.text(0, 84, fighter.name, textStyle(26)).setOrigin(0.5);
    const element = scene.add.text(0, 112, fighter.element, textStyle(18, COLOURS.muted)).setOrigin(0.5);
    this.add([this.ring, this.shape, this.marker, name, element]);

    this.health = new Bar(scene, this, 128, 'Health', fighter.maxHealth, FILLS.health);
    this.resolve = startResolve === null ? null : new Bar(scene, this, 176, 'Resolve', startResolve, FILLS.resolve);
  }

  setHealth(value: number): void {
    this.health.set(value);
  }

  setResolve(value: number): void {
    this.resolve?.set(value);
  }

  setGuarded(guarded: boolean): void {
    this.ring.setVisible(guarded);
  }

  setTargeted(targeted: boolean): void {
    this.marker.setVisible(targeted);
  }

  /** Steps towards the other side when acting. */
  lunge(direction: 1 | -1): void {
    this.animate({ x: { from: 0, to: 30 * direction }, duration: 120, yoyo: true });
  }

  shake(): void {
    this.animate({ angle: { from: -12, to: 12 }, duration: 60, yoyo: true, repeat: 2 });
  }

  /** Always starts and ends at rest, even if the player skips ahead halfway through. */
  private animate(changes: Omit<Types.Tweens.TweenBuilderConfig, 'targets'>): void {
    const rest = () => this.shape.setPosition(0, 0).setAngle(0);
    this.scene.tweens.killTweensOf(this.shape);
    rest();
    this.scene.tweens.add({ ...changes, targets: this.shape, onComplete: rest });
  }

  leave(): void {
    this.setTargeted(false);
    this.scene.tweens.add({ targets: this, alpha: 0.35, duration: 300 });
  }
}

/** Each element has its own shape, so it can be told apart without colour. */
export function makeShape(scene: Scene, { element }: Fighter): GameObjects.Shape {
  const fill = ELEMENT_FILLS[element];
  switch (element) {
    case 'flame':
      return scene.add.triangle(0, 0, 0, 90, 50, 0, 100, 90, fill);
    case 'shade':
      return scene.add.rectangle(0, 0, 76, 76, fill);
    case 'tide':
      return scene.add.circle(0, 0, 46, fill);
  }
}
