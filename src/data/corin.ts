import type { Enemy } from '../battle/types';
import type { StoryFlags } from './flags';

/** Scene 2: your rival, who is putting the lamps out on purpose. */
export const CORIN: Enemy = {
  id: 'corin',
  name: 'Corin',
  element: 'shade',
  maxHealth: 90,
  attack: 10,
  defence: 10,
  startResolve: 30,
  moves: [
    { kind: 'attack', id: 'snuff', name: 'Snuff', element: 'shade', power: 14 },
    { kind: 'attack', id: 'rain-bucket', name: 'Rain Bucket', element: 'tide', power: 14 },
    { kind: 'guard', id: 'step-back', name: 'Step Back' },
  ],
  topics: [
    { id: 'teacher-ashamed', text: 'Our teacher would be ashamed of you.', resolveChange: 6 },
    { id: 'what-did-you-see', text: 'What did you see at the lighthouse?', resolveChange: -12 },
    { id: 'coward', text: 'Only a coward works in the dark.', resolveChange: 6 },
    { id: 'we-can-help', text: "You don't have to do this alone.", resolveChange: -12 },
    { id: 'you-are-scared', text: "You're not angry. You're scared.", resolveChange: -12 },
  ],
};

/**
 * His three good topics take away 36 and each bad one adds 6, so this decides how many
 * mistakes still let you talk him down: two, one or none.
 */
const RESOLVE = { listened: 24, questioned: 30, accused: 36 } as const;

/** Corin as he is after the way you first spoke to him. */
export function corinFor({ corinApproach = 'questioned' }: StoryFlags): Enemy {
  return { ...CORIN, startResolve: RESOLVE[corinApproach] };
}
