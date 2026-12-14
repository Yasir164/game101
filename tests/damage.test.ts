import { describe, expect, it } from 'vitest';
import { damageOf, effectOf } from '../src/battle/damage';
import type { AttackMove } from '../src/battle/types';

const flame: AttackMove = { kind: 'attack', id: 'f', name: 'Flame', element: 'flame', power: 10 };
const even = { attack: 10 };

describe('effectOf', () => {
  it.each([
    ['flame', 'shade', 'strong'],
    ['shade', 'tide', 'strong'],
    ['tide', 'flame', 'strong'],
    ['shade', 'flame', 'weak'],
    ['tide', 'shade', 'weak'],
    ['flame', 'tide', 'weak'],
    ['flame', 'flame', 'normal'],
    ['shade', 'shade', 'normal'],
    ['tide', 'tide', 'normal'],
  ] as const)('%s against %s is %s', (attack, defender, expected) => {
    expect(effectOf(attack, defender)).toBe(expected);
  });
});

describe('damageOf', () => {
  it('uses the element multipliers', () => {
    expect(damageOf(flame, even, { defence: 10, element: 'flame' }, false)).toBe(10);
    expect(damageOf(flame, even, { defence: 10, element: 'shade' }, false)).toBe(15);
    expect(damageOf(flame, even, { defence: 10, element: 'tide' }, false)).toBe(7);
  });

  it('goes up with attack and down with defence', () => {
    expect(damageOf(flame, { attack: 20 }, { defence: 10, element: 'flame' }, false)).toBe(20);
    expect(damageOf(flame, even, { defence: 20, element: 'flame' }, false)).toBe(5);
  });

  it('is halved by guarding', () => {
    expect(damageOf(flame, even, { defence: 10, element: 'flame' }, true)).toBe(5);
  });

  it('always does at least 1', () => {
    expect(damageOf(flame, { attack: 1 }, { defence: 999, element: 'tide' }, true)).toBe(1);
  });
});
