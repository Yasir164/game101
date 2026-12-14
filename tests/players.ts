import { isFighting, isStanding, playRound, startBattle } from '../src/battle/battle';
import { damageOf } from '../src/battle/damage';
import type { BattleState, Choice, Enemy, EnemyState, Fighter, HeroState, Move, Random } from '../src/battle/types';

/** A pretend player: looks at the battle and chooses for every standing hero. */
export type Player = (state: BattleState, random: Random) => Choice[];

const standing = (state: BattleState) => state.heroes.filter(isStanding);
const target = (state: BattleState) => state.enemies.find(isFighting)!;
const any = <T>(items: readonly T[], random: Random) => items[Math.floor(random() * items.length)]!;

const use = (hero: HeroState, move: Move, targetId: string): Choice => ({
  kind: 'move',
  heroId: hero.fighter.id,
  moveId: move.id,
  targetId,
});

function bestAttack(hero: HeroState, enemy: EnemyState): Choice {
  const power = (move: Move) => (move.kind === 'attack' ? damageOf(move, hero.fighter, enemy.fighter, false) : 0);
  const best = [...hero.fighter.moves].sort((a, b) => power(b) - power(a))[0]!;
  return use(hero, best, enemy.fighter.id);
}

function guardFor(hero: HeroState, targetId: string): Choice {
  return use(hero, hero.fighter.moves.find((move) => move.kind === 'guard')!, targetId);
}

/** How much the enemy's shown plan would hurt. */
function threat(state: BattleState): number {
  const { plan, fighter } = target(state);
  const hero = state.heroes.find((h) => h.fighter.id === plan?.targetId);
  return plan?.move.kind === 'attack' && hero ? damageOf(plan.move, fighter, hero.fighter, false) : 0;
}

/** Presses anything. */
export const masher: Player = (state, random) =>
  standing(state).map((hero) => {
    const move = any(hero.fighter.moves, random);
    return use(hero, move, move.kind === 'guard' ? any(standing(state), random).fighter.id : target(state).fighter.id);
  });

/** Always uses the strongest attack and ignores the plan. */
export const attacker: Player = (state) => standing(state).map((hero) => bestAttack(hero, target(state)));

/** Reads the plan: one hero guards against big hits while the other attacks. */
export const planner: Player = (state) =>
  standing(state).map((hero, i, all) =>
    i === all.length - 1 && all.length > 1 && threat(state) >= 10
      ? guardFor(hero, target(state).plan!.targetId)
      : bestAttack(hero, target(state)),
  );

/** One hero talks, using the given topics in order, while the other guards. Fights once they run out. */
export const talker =
  (topicIds: readonly string[]): Player =>
  (state, random) => {
    const enemy = target(state);
    const topicId = topicIds.find((id) => !enemy.heard.includes(id));
    if (!topicId) return planner(state, random);
    return standing(state).map((hero, i) => {
      if (i === 0) return { kind: 'talk', heroId: hero.fighter.id, topicId, targetId: enemy.fighter.id };
      return threat(state) > 0 ? guardFor(hero, enemy.plan!.targetId) : bestAttack(hero, enemy);
    });
  };

export function playToTheEnd(heroes: readonly Fighter[], enemies: readonly Enemy[], player: Player, random: Random): BattleState {
  let state = startBattle(heroes, enemies, random);
  while (!state.outcome) {
    if (state.round > 200) throw new Error('This battle never ends');
    state = playRound(state, player(state, random), random).state;
  }
  return state;
}
