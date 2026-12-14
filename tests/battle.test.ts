import { describe, expect, it } from 'vitest';
import { playRound, startBattle } from '../src/battle/battle';
import type { BattleState, Choice, Enemy, Fighter, Move } from '../src/battle/types';

const strike: Move = { kind: 'attack', id: 'strike', name: 'Strike', element: 'flame', power: 10 };
const block: Move = { kind: 'guard', id: 'block', name: 'Block' };

// Everyone is the same element with even stats, so a plain hit always does 10.
const fighter = (id: string, maxHealth = 30): Fighter => ({
  id,
  name: id,
  element: 'flame',
  maxHealth,
  attack: 10,
  defence: 10,
  moves: [strike, block],
});
const enemy = (id: string, changes: Partial<Enemy> = {}): Enemy => ({
  ...fighter(id),
  moves: [strike],
  startResolve: 10,
  topics: [
    { id: 'kind', text: '', resolveChange: -5 },
    { id: 'kinder', text: '', resolveChange: -5 },
    { id: 'rude', text: '', resolveChange: 5 },
  ],
  ...changes,
});

const first = () => 0; // Always plans the first move, against the first standing hero.
const use = (heroId: string, moveId: string, targetId: string): Choice => ({ kind: 'move', heroId, moveId, targetId });
const say = (heroId: string, topicId: string, targetId: string): Choice => ({ kind: 'talk', heroId, topicId, targetId });
const play = (state: BattleState, ...choices: Choice[]) => playRound(state, choices, first);
const health = (state: BattleState) => [...state.heroes, ...state.enemies].map((f) => f.health);

describe('a round', () => {
  it('lets heroes act first, then carries out the plan that was shown', () => {
    const start = startBattle([fighter('ann'), fighter('ben')], [enemy('foe')], first);
    expect(start.enemies[0]?.plan).toEqual({ move: strike, targetId: 'ann' });

    const { state, events } = play(start, use('ann', 'strike', 'foe'), use('ben', 'strike', 'foe'));
    expect(health(state)).toEqual([20, 30, 10]);
    expect(events.map((e) => e.type)).toEqual(['hit', 'hit', 'hit']);
    expect(state.round).toBe(2);
  });

  it('does not change the state it was given', () => {
    const start = startBattle([fighter('ann')], [enemy('foe')], first);
    const copy = structuredClone(start);
    play(start, say('ann', 'kind', 'foe'));
    expect(start).toEqual(copy);
  });

  it('halves damage to whoever is guarded, for that round only', () => {
    const start = startBattle([fighter('ann'), fighter('ben')], [enemy('foe')], first);
    const one = play(start, use('ann', 'strike', 'foe'), use('ben', 'block', 'ann')).state;
    expect(health(one)[0]).toBe(25);
    const two = play(one, say('ann', 'kind', 'foe'), use('ben', 'strike', 'foe')).state;
    expect(health(two)[0]).toBe(15);
  });

  it('puts an enemy guard up before the heroes hit', () => {
    const start = startBattle([fighter('ann')], [enemy('foe', { moves: [block] })], first);
    expect(health(play(start, use('ann', 'strike', 'foe')).state)).toEqual([30, 25]);
  });

  it('cancels the plan of an enemy who is already out', () => {
    const start = startBattle([fighter('ann')], [enemy('weak', { maxHealth: 10 }), enemy('foe')], first);
    const { state } = play(start, use('ann', 'strike', 'weak'));
    expect(health(state)).toEqual([20, 0, 30]);
    expect(state.enemies[0]?.plan).toBeNull();
  });

  it('moves a hit to the next target when the first is already out', () => {
    const start = startBattle([fighter('ann', 10), fighter('ben')], [enemy('a', { maxHealth: 10 }), enemy('b'), enemy('c')], first);
    const { state } = play(start, use('ann', 'strike', 'a'), use('ben', 'strike', 'a'));
    // b puts ann down, so c turns to ben.
    expect(health(state)).toEqual([0, 20, 0, 20, 30]);
  });
});

describe('talking', () => {
  it('lowers resolve with a good topic and raises it with a bad one', () => {
    const start = startBattle([fighter('ann')], [enemy('foe')], first);
    const rude = play(start, say('ann', 'rude', 'foe'));
    expect(rude.state.enemies[0]?.resolve).toBe(15);
    expect(rude.events[0]).toMatchObject({ type: 'talk', change: 5 });
    expect(play(rude.state, say('ann', 'kind', 'foe')).state.enemies[0]?.resolve).toBe(10);
  });
});

describe('how a battle ends', () => {
  const heroes = [fighter('ann'), fighter('ben')];

  it('won: every enemy is beaten', () => {
    const start = startBattle(heroes, [enemy('foe', { maxHealth: 20 })], first);
    const { state, events } = play(start, use('ann', 'strike', 'foe'), use('ben', 'strike', 'foe'));
    expect(state.outcome).toBe('won');
    expect(health(state)).toEqual([30, 30, 0]);
    expect(events.at(-1)).toEqual({ type: 'end', outcome: 'won' });
  });

  it('lost: every hero is down', () => {
    const start = startBattle([fighter('ann', 10)], [enemy('foe')], first);
    expect(play(start, use('ann', 'strike', 'foe')).state.outcome).toBe('lost');
  });

  it('talked: every enemy is calmed', () => {
    const start = startBattle(heroes, [enemy('foe')], first);
    const one = play(start, say('ann', 'kind', 'foe'), use('ben', 'block', 'ann')).state;
    expect(one.outcome).toBeNull();
    expect(play(one, say('ann', 'kinder', 'foe'), use('ben', 'block', 'ann')).state.outcome).toBe('talked');
  });

  it('counts as won if one enemy is beaten and another calmed', () => {
    const foes = [enemy('a', { maxHealth: 10 }), enemy('b', { startResolve: 5 })];
    const start = startBattle(heroes, foes, first);
    expect(play(start, use('ann', 'strike', 'a'), say('ben', 'kind', 'b')).state.outcome).toBe('won');
  });
});

describe('choices that should never happen', () => {
  const start = startBattle([fighter('ann'), fighter('ben')], [enemy('foe')], first);
  const ben = use('ben', 'strike', 'foe');

  it.each<[string, Choice[], RegExp]>([
    ['a missing hero', [ben], /exactly one choice/],
    ['a hero choosing twice', [ben, ben], /exactly one choice/],
    ['an unknown move', [use('ann', 'dance', 'foe'), ben], /no move called "dance"/],
    ['an unknown topic', [say('ann', 'weather', 'foe'), ben], /no topic called "weather"/],
    ['attacking a friend', [use('ann', 'strike', 'ben'), ben], /No fighter called "ben"/],
    ['two heroes talking', [say('ann', 'kind', 'foe'), say('ben', 'kinder', 'foe')], /Only one hero/],
  ])('refuses %s', (_name, choices, message) => {
    expect(() => play(start, ...choices)).toThrow(message);
  });

  it('refuses a topic that was already used, and any round after the end', () => {
    const heard = play(start, say('ann', 'kind', 'foe'), ben).state;
    expect(() => play(heard, say('ann', 'kind', 'foe'), ben)).toThrow(/already been used/);
    const over = play(heard, say('ann', 'kinder', 'foe'), ben).state;
    expect(() => play(over, ben)).toThrow(/already over/);
  });
});
