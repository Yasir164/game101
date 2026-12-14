import type { Fighter } from '../battle/types';

export const APPRENTICE: Fighter = {
  id: 'apprentice',
  name: 'Apprentice',
  element: 'flame',
  maxHealth: 40,
  attack: 10,
  defence: 10,
  moves: [
    { kind: 'attack', id: 'lantern-strike', name: 'Lantern Strike', element: 'flame', power: 7 },
    { kind: 'attack', id: 'smoke-veil', name: 'Smoke Veil', element: 'shade', power: 7 },
    { kind: 'guard', id: 'raise-lantern', name: 'Raise Lantern' },
  ],
};

export const WREN: Fighter = {
  id: 'wren',
  name: 'Wren',
  element: 'tide',
  maxHealth: 34,
  attack: 11,
  defence: 9,
  moves: [
    { kind: 'attack', id: 'river-sling', name: 'River Sling', element: 'tide', power: 8 },
    { kind: 'attack', id: 'spark-stone', name: 'Spark Stone', element: 'flame', power: 5 },
    { kind: 'guard', id: 'step-in', name: 'Step In' },
  ],
};

export const PARTY: readonly Fighter[] = [APPRENTICE, WREN];
