import { damageOf, effectOf } from './damage';
import type {
  AttackMove,
  BattleEvent,
  BattleState,
  Choice,
  Enemy,
  EnemyState,
  Fighter,
  HeroState,
  Move,
  Outcome,
  Plan,
  Random,
} from './types';

export function isStanding(hero: HeroState): boolean {
  return hero.health > 0;
}

/** False once an enemy is beaten or talked down. */
export function isFighting(enemy: EnemyState): boolean {
  return enemy.health > 0 && enemy.resolve > 0;
}

export function startBattle(heroes: readonly Fighter[], enemies: readonly Enemy[], random: Random): BattleState {
  if (heroes.length === 0 || enemies.length === 0) throw new Error('A battle needs at least one fighter on each side');
  const ids = [...heroes, ...enemies].map((fighter) => fighter.id);
  if (new Set(ids).size !== ids.length) throw new Error('Every fighter in a battle needs a different id');

  const heroStates = heroes.map((fighter) => ({ fighter, health: fighter.maxHealth }));
  return {
    round: 1,
    heroes: heroStates,
    enemies: enemies.map((fighter) => ({
      fighter,
      health: fighter.maxHealth,
      resolve: fighter.startResolve,
      heard: [],
      plan: makePlan(fighter, heroStates, random),
    })),
    outcome: null,
  };
}

/**
 * Plays one round and returns the new state, leaving the old one unchanged.
 * Order: every guard goes up, then heroes act, then enemies carry out their plans.
 */
export function playRound(
  state: BattleState,
  choices: readonly Choice[],
  random: Random,
): { state: BattleState; events: BattleEvent[] } {
  checkChoices(state, choices);

  const heroes = state.heroes.map((hero) => ({ ...hero }));
  const enemies = state.enemies.map((enemy) => ({ ...enemy }));
  const events: BattleEvent[] = [];
  const guarded = new Set<string>();

  const finish = (outcome: Outcome) => {
    events.push({ type: 'end', outcome });
    return { state: { round: state.round, heroes, enemies, outcome }, events };
  };

  const guard = (by: string, target: string) => {
    guarded.add(target);
    events.push({ type: 'guard', by, target });
  };

  const hit = (by: Fighter, move: AttackMove, target: { fighter: Fighter; health: number }) => {
    const isGuarded = guarded.has(target.fighter.id);
    const damage = damageOf(move, by, target.fighter, isGuarded);
    target.health = Math.max(0, target.health - damage);
    events.push({
      type: 'hit',
      by: by.id,
      target: target.fighter.id,
      moveId: move.id,
      damage,
      effect: effectOf(move.element, target.fighter.element),
      guarded: isGuarded,
    });
    if (target.health === 0) events.push({ type: 'down', target: target.fighter.id });
  };

  // 1. Guards
  for (const choice of choices) {
    if (choice.kind === 'move' && moveOf(state, choice).kind === 'guard') guard(choice.heroId, choice.targetId);
  }
  for (const { fighter, plan } of enemies) {
    if (plan?.move.kind === 'guard') guard(fighter.id, plan.targetId);
  }

  // 2. Heroes
  for (const choice of choices) {
    const hero = find(heroes, choice.heroId);
    const chosen = enemies.find((enemy) => enemy.fighter.id === choice.targetId);

    if (choice.kind === 'talk') {
      if (!chosen || !isFighting(chosen)) {
        events.push({ type: 'skip', by: choice.heroId });
        continue;
      }
      const { fighter } = chosen;
      const topic = fighter.topics.find(({ id }) => id === choice.topicId)!;
      const before = chosen.resolve;
      chosen.resolve = Math.max(0, before + topic.resolveChange);
      chosen.heard = [...chosen.heard, topic.id];
      events.push({ type: 'talk', by: choice.heroId, target: fighter.id, topicId: topic.id, change: chosen.resolve - before });
      if (chosen.resolve === 0) events.push({ type: 'calmed', target: fighter.id });
    } else {
      const move = moveOf(state, choice);
      if (move.kind === 'guard') continue;
      // If the first hero already dealt with this enemy, move on to the next one.
      const target = chosen && isFighting(chosen) ? chosen : enemies.find(isFighting)!;
      hit(hero.fighter, move, target);
    }

    if (!enemies.some(isFighting)) {
      // Talking only counts as the ending if nobody had to be beaten.
      return finish(enemies.every((enemy) => enemy.health > 0) ? 'talked' : 'won');
    }
  }

  // 3. Enemies
  for (const enemy of enemies) {
    if (!isFighting(enemy) || enemy.plan?.move.kind !== 'attack') continue;
    const planned = find(heroes, enemy.plan.targetId);
    hit(enemy.fighter, enemy.plan.move, isStanding(planned) ? planned : heroes.find(isStanding)!);
    if (!heroes.some(isStanding)) return finish('lost');
  }

  return {
    state: {
      round: state.round + 1,
      heroes,
      enemies: enemies.map((enemy) => ({
        ...enemy,
        plan: isFighting(enemy) ? makePlan(enemy.fighter, heroes, random) : null,
      })),
      outcome: null,
    },
    events,
  };
}

function makePlan(enemy: Enemy, heroes: readonly HeroState[], random: Random): Plan {
  const move = pick(enemy.moves, random);
  const targetId = move.kind === 'guard' ? enemy.id : pick(heroes.filter(isStanding), random).fighter.id;
  return { move, targetId };
}

function pick<T>(items: readonly T[], random: Random): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('Nothing to pick from');
  return item;
}

function find<T extends { readonly fighter: Fighter }>(side: readonly T[], id: string): T {
  const found = side.find(({ fighter }) => fighter.id === id);
  if (!found) throw new Error(`No fighter called "${id}" on that side`);
  return found;
}

function moveOf(state: BattleState, choice: Extract<Choice, { kind: 'move' }>): Move {
  const { fighter } = find(state.heroes, choice.heroId);
  const move = fighter.moves.find(({ id }) => id === choice.moveId);
  if (!move) throw new Error(`${fighter.name} has no move called "${choice.moveId}"`);
  return move;
}

/** A wrong choice here is a bug in the screen, so stop loudly instead of guessing. */
function checkChoices(state: BattleState, choices: readonly Choice[]): void {
  if (state.outcome) throw new Error('This battle is already over');

  const standing = state.heroes.filter(isStanding).map(({ fighter }) => fighter.id);
  const choosing = choices.map((choice) => choice.heroId);
  if ([...standing].sort().join() !== [...choosing].sort().join()) {
    throw new Error('Every standing hero needs exactly one choice');
  }
  if (choices.filter((choice) => choice.kind === 'talk').length > 1) {
    throw new Error('Only one hero can talk each round');
  }

  for (const choice of choices) {
    const guarding = choice.kind === 'move' && moveOf(state, choice).kind === 'guard';
    if (guarding) {
      if (!isStanding(find(state.heroes, choice.targetId))) throw new Error('Cannot guard someone who is down');
      continue;
    }
    const target = find(state.enemies, choice.targetId);
    if (!isFighting(target)) throw new Error(`${target.fighter.name} is already out of the battle`);
    if (choice.kind === 'talk') {
      if (!target.fighter.topics.some(({ id }) => id === choice.topicId)) {
        throw new Error(`${target.fighter.name} has no topic called "${choice.topicId}"`);
      }
      if (target.heard.includes(choice.topicId)) throw new Error(`"${choice.topicId}" has already been used`);
    }
  }
}
