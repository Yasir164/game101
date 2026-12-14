import type { AttackMove, Effect, Element, Fighter } from './types';

const BEATS: Record<Element, Element> = {
  flame: 'shade',
  shade: 'tide',
  tide: 'flame',
};

const MULTIPLIER: Record<Effect, number> = {
  strong: 1.5,
  weak: 0.67,
  normal: 1,
};

const GUARD_MULTIPLIER = 0.5;

export function effectOf(attack: Element, defender: Element): Effect {
  if (BEATS[attack] === defender) return 'strong';
  if (BEATS[defender] === attack) return 'weak';
  return 'normal';
}

/** Always the same answer for the same inputs, so a visible plan can be trusted. */
export function damageOf(
  move: AttackMove,
  attacker: Pick<Fighter, 'attack'>,
  defender: Pick<Fighter, 'defence' | 'element'>,
  guarded: boolean,
): number {
  const base = (move.power * attacker.attack) / defender.defence;
  const total = base * MULTIPLIER[effectOf(move.element, defender.element)] * (guarded ? GUARD_MULTIPLIER : 1);
  return Math.max(1, Math.round(total));
}
