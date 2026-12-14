import { describe, expect, it } from 'vitest';
import { playRound, startBattle } from '../src/battle/battle';
import { describeEvent, describePlan } from '../src/battle/describe';
import { BattleMenu } from '../src/battle/menu';
import type { BattleState, Choice, Enemy } from '../src/battle/types';
import { CORIN } from '../src/data/corin';
import { PARTY } from '../src/data/party';
import { seeded } from './helpers';

const TWIN: Enemy = { ...CORIN, id: 'twin', name: 'Twin' };
const first = () => 0; // Corin plans Snuff on the Apprentice.
const last = () => 0.99; // Corin plans Step Back.

const open = (enemies: Enemy[] = [CORIN], random = first) => new BattleMenu(startBattle(PARTY, enemies, random));
const labels = (menu: BattleMenu) => menu.options.map((option) => option.label);
const pick = (menu: BattleMenu, label: string) => menu.pick(labels(menu).indexOf(label));

describe('BattleMenu', () => {
  it('asks each hero in turn, then returns both choices', () => {
    const menu = open();
    expect(menu.title).toBe('What will Apprentice do?');
    expect(pick(menu, 'Lantern Strike')).toBeNull();
    expect(menu.title).toBe('What will Wren do?');
    pick(menu, 'Step In');
    expect(menu.title).toBe('Guard who?');
    expect(pick(menu, 'Apprentice')).toEqual([
      { kind: 'move', heroId: 'apprentice', moveId: 'lantern-strike', targetId: 'corin' },
      { kind: 'move', heroId: 'wren', moveId: 'step-in', targetId: 'apprentice' },
    ]);
  });

  it('shows the exact damage, including when the enemy plans to guard', () => {
    expect(open().options[0]?.detail).toBe('11 damage (strong)');
    expect(open([CORIN], last).options[0]?.detail).toBe('5 damage (strong, guarded)');
  });

  it('asks who to hit only when there is more than one enemy', () => {
    const menu = open([CORIN, TWIN]);
    pick(menu, 'Lantern Strike');
    expect(labels(menu)).toEqual(['Corin', 'Twin']);
  });

  it('lets only one hero talk, and goes back to the previous hero', () => {
    const menu = open();
    pick(menu, 'Talk');
    menu.pick(0);
    const talk = menu.options.at(-1);
    expect(talk).toMatchObject({ label: 'Talk', disabled: true });
    expect(pick(menu, 'Talk')).toBeNull();
    expect(menu.hero.name).toBe('Wren');

    menu.back();
    expect(menu.title).toBe('What will Apprentice say?');
    menu.back();
    menu.back(); // Already at the start, so this does nothing.
    expect(menu.title).toBe('What will Apprentice do?');
  });

  it('only ever produces choices the battle accepts', () => {
    for (let seed = 0; seed < 300; seed++) {
      const random = seeded(seed);
      let battle: BattleState = startBattle(PARTY, seed % 2 ? [CORIN] : [CORIN, TWIN], random);
      while (!battle.outcome) {
        const menu = new BattleMenu(battle);
        let choices: readonly Choice[] | null = null;
        while (!choices) {
          if (random() < 0.1) menu.back();
          choices = menu.pick(Math.floor(random() * menu.options.length));
        }
        const round = playRound(battle, choices, random);
        for (const event of round.events) expect(describeEvent(battle, event)).not.toMatch(/undefined|^$/);
        battle = round.state;
      }
    }
  });
});

describe('describePlan', () => {
  it('matches the damage the plan really does', () => {
    const battle = startBattle(PARTY, [CORIN], first);
    const text = describePlan(battle, battle.enemies[0]!);
    const { events } = playRound(
      battle,
      PARTY.map((hero) => ({ kind: 'move', heroId: hero.id, moveId: hero.moves[0]!.id, targetId: 'corin' })),
      first,
    );
    const hit = events.find((event) => event.type === 'hit' && event.by === 'corin');
    expect(hit).toMatchObject({ target: 'apprentice', damage: 9 });
    expect(text).toBe('Snuff on Apprentice: 9 damage (weak)');
  });
});
