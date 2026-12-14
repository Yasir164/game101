import { damageOf, effectOf } from './damage';
import type { AttackMove, BattleEvent, BattleState, EnemyState, Fighter } from './types';

const ENDINGS = {
  won: 'You won the fight.',
  lost: 'You lost the fight.',
  talked: 'You talked them down.',
} as const;

const EFFECTS = { strong: ' It hits hard!', weak: ' It barely lands.', normal: '' } as const;

function fighterIn(battle: BattleState, id: string): Fighter {
  return [...battle.heroes, ...battle.enemies].find(({ fighter }) => fighter.id === id)!.fighter;
}

export function damageText(move: AttackMove, attacker: Fighter, defender: Fighter, guarded: boolean): string {
  const effect = effectOf(move.element, defender.element);
  const notes = [effect === 'normal' ? '' : effect, guarded ? 'guarded' : ''].filter(Boolean);
  return `${damageOf(move, attacker, defender, guarded)} damage${notes.length ? ` (${notes.join(', ')})` : ''}`;
}

/** What an enemy is about to do, including exactly how much it will hurt. */
export function describePlan(battle: BattleState, { fighter, plan }: EnemyState): string {
  if (!plan) return '';
  if (plan.move.kind === 'guard') return `${plan.move.name}: takes half damage this round`;
  const target = fighterIn(battle, plan.targetId);
  return `${plan.move.name} on ${target.name}: ${damageText(plan.move, fighter, target, false)}`;
}

export function describeEvent(battle: BattleState, event: BattleEvent): string {
  const name = (id: string) => fighterIn(battle, id).name;
  switch (event.type) {
    case 'guard':
      return event.by === event.target ? `${name(event.by)} is on guard.` : `${name(event.by)} guards ${name(event.target)}.`;
    case 'hit': {
      const move = fighterIn(battle, event.by).moves.find(({ id }) => id === event.moveId)!;
      const guarded = event.guarded ? ' The guard takes half of it.' : '';
      return `${name(event.by)} uses ${move.name} on ${name(event.target)}: ${event.damage} damage.${EFFECTS[event.effect]}${guarded}`;
    }
    case 'talk': {
      const enemy = battle.enemies.find(({ fighter }) => fighter.id === event.target)!.fighter;
      const { text } = enemy.topics.find(({ id }) => id === event.topicId)!;
      const reaction = event.change < 0 ? `${enemy.name} wavers.` : `${enemy.name} hardens.`;
      return `${name(event.by)}: "${text}"\n${reaction}`;
    }
    case 'skip':
      return `${name(event.by)} has nobody left to talk to.`;
    case 'down':
      return `${name(event.target)} is down.`;
    case 'calmed':
      return `${name(event.target)} stops fighting.`;
    case 'end':
      return ENDINGS[event.outcome];
  }
}
