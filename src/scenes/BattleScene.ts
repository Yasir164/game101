import { type GameObjects, Scene } from 'phaser';
import { isFighting, playRound, startBattle } from '../battle/battle';
import { describeEvent, describePlan } from '../battle/describe';
import { BattleMenu } from '../battle/menu';
import type { BattleEvent, BattleState, Choice, Enemy, Fighter } from '../battle/types';
import { FighterView } from './FighterView';
import { COLOURS, FILLS, HEIGHT, pressOf, textStyle, WIDTH } from './style';

export interface BattleSetup {
  readonly heroes: readonly Fighter[];
  readonly enemies: readonly Enemy[];
}

const PANEL_TOP = 460;
const OPTIONS_TOP = PANEL_TOP + 58;
const FIGHTERS_Y = 200;
const EVENT_MS = 1600;

/** Draws a battle and passes key presses on. All the rules live in src/battle. */
export class BattleScene extends Scene {
  private setup!: BattleSetup;
  private battle!: BattleState;
  private menu: BattleMenu | null = null;
  private selected = 0;
  private skipWait: (() => void) | null = null;

  private views = new Map<string, FighterView>();
  private planText!: GameObjects.Text;
  private heading!: GameObjects.Text;
  private optionTexts: GameObjects.Text[] = [];
  private detail!: GameObjects.Text;
  private hint!: GameObjects.Text;

  constructor() {
    super('battle');
  }

  init(setup: BattleSetup): void {
    this.setup = setup;
    this.menu = null;
    this.skipWait = null;
    this.views = new Map();
    this.optionTexts = [];
  }

  create(): void {
    this.battle = startBattle(this.setup.heroes, this.setup.enemies, Math.random);
    this.battle.heroes.forEach(({ fighter }, i) => {
      this.views.set(fighter.id, new FighterView(this, 200 + i * 260, FIGHTERS_Y, fighter, null));
    });
    this.battle.enemies.forEach(({ fighter }, i, all) => {
      const x = WIDTH - 220 - (all.length - 1 - i) * 260;
      this.views.set(fighter.id, new FighterView(this, x, FIGHTERS_Y, fighter, fighter.startResolve));
    });

    this.planText = this.add.text(WIDTH / 2, 36, '', { ...textStyle(26, COLOURS.danger), align: 'center' }).setOrigin(0.5, 0);
    this.add.rectangle(0, PANEL_TOP, WIDTH, HEIGHT - PANEL_TOP, FILLS.panel).setOrigin(0);
    this.heading = this.add.text(60, PANEL_TOP + 16, '', { ...textStyle(26), wordWrap: { width: WIDTH - 120 } });
    this.detail = this.add.text(700, OPTIONS_TOP, '', { ...textStyle(24, COLOURS.muted), wordWrap: { width: 520 } });
    this.hint = this.add.text(WIDTH - 60, HEIGHT - 10, '', textStyle(18, COLOURS.muted)).setOrigin(1, 1);
    this.add.text(60, HEIGHT - 10, 'Flame beats Shade, Shade beats Tide, Tide beats Flame', textStyle(18, COLOURS.muted)).setOrigin(0, 1);

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));
    this.startChoosing();
  }

  private onKey(event: KeyboardEvent): void {
    const press = pressOf(event);
    if (!press) return;

    if (this.skipWait) {
      if (press === 'confirm') this.skipWait();
    } else if (this.menu) {
      this.useMenu(this.menu, press);
    } else if (this.battle.outcome) {
      if (press === 'confirm') this.scene.restart(this.setup);
      if (press === 'back') this.scene.start('title');
    }
  }

  private useMenu(menu: BattleMenu, press: 'confirm' | 'back' | 'up' | 'down'): void {
    const count = menu.options.length;
    if (press === 'up') this.selected = (this.selected + count - 1) % count;
    if (press === 'down') this.selected = (this.selected + 1) % count;
    if (press === 'back') {
      menu.back();
      this.selected = 0;
    }
    if (press === 'confirm' && !menu.options[this.selected]?.disabled) {
      const choices = menu.pick(this.selected);
      this.selected = 0;
      if (choices) {
        void this.playChoices(choices);
        return;
      }
    }
    this.drawMenu(menu);
  }

  private startChoosing(): void {
    this.menu = new BattleMenu(this.battle);
    this.selected = 0;
    this.drawPlans();
    this.drawMenu(this.menu);
  }

  private drawPlans(): void {
    const enemies = this.battle.enemies.filter(isFighting);
    this.planText.setText(enemies.map((enemy) => `${enemy.fighter.name} plans ${describePlan(this.battle, enemy)}`));
    const targets = enemies.map(({ plan }) => (plan?.move.kind === 'attack' ? plan.targetId : null));
    for (const [id, view] of this.views) view.setTargeted(targets.includes(id));
  }

  private drawMenu(menu: BattleMenu): void {
    this.heading.setText(menu.title);
    this.clearOptions();
    menu.options.forEach((option, i) => {
      const chosen = i === this.selected;
      const colour = option.disabled ? COLOURS.muted : chosen ? COLOURS.highlight : COLOURS.text;
      this.optionTexts.push(
        this.add
          .text(60, OPTIONS_TOP + i * 30, `${chosen ? '▶' : '   '} ${option.label}`, textStyle(24, colour))
          .setAlpha(option.disabled ? 0.6 : 1),
      );
    });
    this.detail.setText(menu.options[this.selected]?.detail ?? '');
    this.hint.setText('↑ ↓ choose   Enter select   Esc back');
  }

  private clearOptions(): void {
    for (const text of this.optionTexts) text.destroy();
    this.optionTexts = [];
    this.detail.setText('');
  }

  private async playChoices(choices: readonly Choice[]): Promise<void> {
    const before = this.battle;
    const { state, events } = playRound(before, choices, Math.random);
    this.menu = null;
    this.clearOptions();
    this.hint.setText('Enter next');

    const health = new Map([...before.heroes, ...before.enemies].map((f) => [f.fighter.id, f.health]));
    const resolve = new Map(before.enemies.map((enemy) => [enemy.fighter.id, enemy.resolve]));
    for (const event of events) {
      this.showEvent(event, health, resolve);
      this.heading.setText(describeEvent(before, event));
      if (event.type !== 'end') await this.wait(EVENT_MS);
    }

    this.battle = state;
    for (const view of this.views.values()) view.setGuarded(false);
    if (state.outcome) {
      this.planText.setText('');
      for (const view of this.views.values()) view.setTargeted(false);
      this.hint.setText('Enter fight again   Esc title');
    } else {
      this.startChoosing();
    }
  }

  private showEvent(event: BattleEvent, health: Map<string, number>, resolve: Map<string, number>): void {
    switch (event.type) {
      case 'guard':
        this.views.get(event.target)?.setGuarded(true);
        break;
      case 'hit': {
        const left = Math.max(0, health.get(event.target)! - event.damage);
        health.set(event.target, left);
        this.views.get(event.by)?.lunge(this.isHero(event.by) ? 1 : -1);
        this.views.get(event.target)?.shake();
        this.views.get(event.target)?.setHealth(left);
        break;
      }
      case 'talk': {
        const left = resolve.get(event.target)! + event.change;
        resolve.set(event.target, left);
        this.views.get(event.target)?.setResolve(left);
        break;
      }
      case 'down':
      case 'calmed':
        this.views.get(event.target)?.leave();
        break;
    }
  }

  private isHero(id: string): boolean {
    return this.battle.heroes.some(({ fighter }) => fighter.id === id);
  }

  /** Waits, unless the player presses Enter to move on. */
  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = this.time.delayedCall(ms, () => this.skipWait?.());
      this.skipWait = () => {
        timer.remove();
        this.skipWait = null;
        resolve();
      };
    });
  }
}
