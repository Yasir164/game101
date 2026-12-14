import { type GameObjects, Scene } from 'phaser';
import type { StoryFlags } from '../data/flags';
import { DialogueRunner } from '../story/dialogue';
import type { Conversation } from '../story/types';
import { makeShape } from './FighterView';
import { OptionList } from './OptionList';
import { COLOURS, FILLS, HEIGHT, PANEL_TOP, pressOf, textStyle, WIDTH } from './style';

export interface DialogueSetup {
  readonly conversation: Conversation;
  readonly flags: StoryFlags;
  readonly onDone: (flags: StoryFlags) => void;
}

const CAST_Y = 260;

/** Draws a conversation and passes key presses on. */
export class DialogueScene extends Scene {
  private setup!: DialogueSetup;
  private runner!: DialogueRunner;
  private cast = new Map<string, GameObjects.Container>();
  private speaker!: GameObjects.Text;
  private words!: GameObjects.Text;
  private hint!: GameObjects.Text;
  private list!: OptionList;

  constructor() {
    super('dialogue');
  }

  init(setup: DialogueSetup): void {
    this.setup = setup;
    this.cast = new Map();
  }

  create(): void {
    const { conversation, flags } = this.setup;
    this.runner = new DialogueRunner(conversation, flags);

    conversation.cast.forEach((fighter, i, all) => {
      const name = this.add.text(0, 84, fighter.name, textStyle(26)).setOrigin(0.5);
      const x = (WIDTH * (i + 1)) / (all.length + 1);
      this.cast.set(fighter.name, this.add.container(x, CAST_Y, [makeShape(this, fighter), name]));
    });

    this.add.rectangle(0, PANEL_TOP, WIDTH, HEIGHT - PANEL_TOP, FILLS.panel).setOrigin(0);
    this.speaker = this.add.text(60, PANEL_TOP + 20, '', textStyle(24, COLOURS.highlight));
    this.words = this.add.text(60, PANEL_TOP + 60, '', { ...textStyle(28), wordWrap: { width: WIDTH - 120 } });
    this.list = new OptionList(this, 60, PANEL_TOP + 68);
    this.hint = this.add.text(WIDTH - 60, HEIGHT - 10, '', textStyle(18, COLOURS.muted)).setOrigin(1, 1);

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));
    this.draw();
  }

  private onKey(event: KeyboardEvent): void {
    const press = pressOf(event);
    const { kind } = this.runner.moment;

    if (press === 'confirm') {
      if (kind === 'line') this.runner.next();
      else this.runner.choose(this.list.selected);
      this.draw();
    } else if (kind === 'choice' && (press === 'up' || press === 'down')) {
      this.list.move(press === 'up' ? -1 : 1);
    }
  }

  private draw(): void {
    const { moment } = this.runner;
    if (moment.kind === 'end') {
      this.setup.onDone(this.runner.flags);
      return;
    }

    const speaker = moment.kind === 'line' ? moment.line.speaker : undefined;
    this.highlight(speaker);
    if (moment.kind === 'line') {
      this.speaker.setText(speaker ?? '');
      this.words.setText(moment.line.text).setColor(speaker ? COLOURS.text : COLOURS.muted);
      this.list.hide();
      this.hint.setText('Enter next');
    } else {
      this.speaker.setText('What do you say?');
      this.words.setText('');
      this.list.show(moment.options.map((label) => ({ label })));
      this.hint.setText('↑ ↓ choose   Enter select');
    }
  }

  /** Dims everyone except the speaker. Nobody is dimmed during narration and choices. */
  private highlight(speaker: string | undefined): void {
    for (const [name, figure] of this.cast) figure.setAlpha(!speaker || name === speaker ? 1 : 0.35);
  }
}
