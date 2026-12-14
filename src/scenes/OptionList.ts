import type { GameObjects, Scene } from 'phaser';
import { COLOURS, textStyle } from './style';

const LINE_HEIGHT = 30;

interface Option {
  readonly label: string;
  readonly disabled?: boolean;
}

/** A list of options with one selected, moved through with up and down. */
export class OptionList {
  private options: readonly Option[] = [];
  private texts: GameObjects.Text[] = [];
  private index = 0;

  constructor(
    private readonly scene: Scene,
    private readonly x: number,
    private readonly y: number,
  ) {}

  get selected(): number {
    return this.index;
  }

  show(options: readonly Option[]): void {
    this.options = options;
    this.index = 0;
    this.draw();
  }

  hide(): void {
    this.show([]);
  }

  move(step: 1 | -1): void {
    const count = this.options.length;
    if (count === 0) return;
    this.index = (this.index + step + count) % count;
    this.draw();
  }

  private draw(): void {
    for (const text of this.texts) text.destroy();
    this.texts = this.options.map(({ label, disabled }, i) => {
      const chosen = i === this.index;
      const colour = disabled ? COLOURS.muted : chosen ? COLOURS.highlight : COLOURS.text;
      return this.scene.add
        .text(this.x, this.y + i * LINE_HEIGHT, `${chosen ? '▶' : '   '} ${label}`, textStyle(24, colour))
        .setAlpha(disabled ? 0.6 : 1);
    });
  }
}
