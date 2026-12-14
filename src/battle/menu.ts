import { isFighting, isStanding } from './battle';
import { damageText } from './describe';
import type { BattleState, Choice, EnemyState, Fighter, HeroState, Move } from './types';

type Step =
  | { readonly kind: 'command' }
  | { readonly kind: 'target'; readonly move: Move }
  | { readonly kind: 'listener' }
  | { readonly kind: 'topic'; readonly targetId: string };

/** One page of the menu, with the choices already made before reaching it. */
interface Page {
  readonly choices: readonly Choice[];
  readonly step: Step;
}

export interface MenuOption {
  readonly label: string;
  readonly detail: string;
  readonly disabled: boolean;
}

interface Entry extends MenuOption {
  readonly next: Step | Choice;
}

const COMMAND: Step = { kind: 'command' };

/** Asks each standing hero in turn what to do. Knows nothing about drawing or keys. */
export class BattleMenu {
  private readonly heroes: readonly HeroState[];
  private readonly enemies: readonly EnemyState[];
  private readonly pages: Page[] = [{ choices: [], step: COMMAND }];

  constructor(battle: BattleState) {
    this.heroes = battle.heroes.filter(isStanding);
    this.enemies = battle.enemies.filter(isFighting);
  }

  get hero(): Fighter {
    return this.heroes[this.page.choices.length]!.fighter;
  }

  get title(): string {
    const { step } = this.page;
    switch (step.kind) {
      case 'command':
        return `What will ${this.hero.name} do?`;
      case 'target':
        return step.move.kind === 'guard' ? 'Guard who?' : `Use ${step.move.name} on who?`;
      case 'listener':
        return 'Talk to who?';
      case 'topic':
        return `What will ${this.hero.name} say?`;
    }
  }

  get options(): readonly MenuOption[] {
    return this.entries();
  }

  /** Returns everyone's choices once the last hero has chosen, otherwise null. */
  pick(index: number): readonly Choice[] | null {
    const entry = this.entries()[index];
    if (!entry || entry.disabled) return null;

    const { next } = entry;
    if (next.kind !== 'move' && next.kind !== 'talk') {
      this.pages.push({ choices: this.page.choices, step: next });
      return null;
    }
    const choices = [...this.page.choices, next];
    if (choices.length === this.heroes.length) return choices;
    this.pages.push({ choices, step: COMMAND });
    return null;
  }

  /** Goes back one page, including to the previous hero. */
  back(): void {
    if (this.pages.length > 1) this.pages.pop();
  }

  private get page(): Page {
    return this.pages.at(-1)!;
  }

  private entries(): Entry[] {
    const { step } = this.page;
    switch (step.kind) {
      case 'command':
        return [...this.hero.moves.map((move) => this.moveEntry(move)), this.talkEntry()];
      case 'target':
        return this.targetEntries(step.move);
      case 'listener':
        return this.enemies.map((enemy) => ({
          label: enemy.fighter.name,
          detail: `Resolve ${enemy.resolve}`,
          disabled: !hasTopics(enemy),
          next: { kind: 'topic', targetId: enemy.fighter.id },
        }));
      case 'topic':
        return this.topicEntries(step.targetId);
    }
  }

  private moveEntry(move: Move): Entry {
    const targets = this.targetEntries(move);
    const only = targets.length === 1 ? targets[0] : undefined;
    const detail = move.kind === 'guard' ? 'Halves the damage one of you takes' : (only?.detail ?? `${move.element} attack`);
    return { label: move.name, detail, disabled: false, next: only?.next ?? { kind: 'target', move } };
  }

  private targetEntries(move: Move): Entry[] {
    const attacker = this.hero;
    const choose = (targetId: string): Choice => ({ kind: 'move', heroId: attacker.id, moveId: move.id, targetId });
    if (move.kind === 'guard') {
      return this.heroes.map(({ fighter, health }) => ({
        label: fighter.name,
        detail: `Health ${health}`,
        disabled: false,
        next: choose(fighter.id),
      }));
    }
    return this.enemies.map(({ fighter, plan }) => ({
      label: fighter.name,
      detail: damageText(move, attacker, fighter, plan?.move.kind === 'guard'),
      disabled: false,
      next: choose(fighter.id),
    }));
  }

  private talkEntry(): Entry {
    const taken = this.page.choices.some((choice) => choice.kind === 'talk');
    const listeners = this.enemies.filter(hasTopics);
    const only = this.enemies.length === 1 ? this.enemies[0] : undefined;
    let detail = 'Lower their resolve with the right words';
    if (listeners.length === 0) detail = 'There is nothing left to say';
    else if (taken) detail = 'Only one of you can talk each round';
    return {
      label: 'Talk',
      detail,
      disabled: taken || listeners.length === 0,
      next: only ? { kind: 'topic', targetId: only.fighter.id } : { kind: 'listener' },
    };
  }

  private topicEntries(targetId: string): Entry[] {
    const enemy = this.enemies.find(({ fighter }) => fighter.id === targetId)!;
    return enemy.fighter.topics.map((topic) => {
      const heard = enemy.heard.includes(topic.id);
      return {
        label: topic.text,
        detail: heard ? 'Already said' : '',
        disabled: heard,
        next: { kind: 'talk', heroId: this.hero.id, topicId: topic.id, targetId },
      };
    });
  }
}

function hasTopics(enemy: EnemyState): boolean {
  return enemy.fighter.topics.some(({ id }) => !enemy.heard.includes(id));
}
