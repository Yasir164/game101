import type { Enemy } from '../battle/types';

/** Scene 2: your rival, who is putting the lamps out on purpose. */
export const CORIN: Enemy = {
  id: 'corin',
  name: 'Corin',
  element: 'shade',
  maxHealth: 90,
  attack: 10,
  defence: 10,
  // Needs all three good topics. One bad topic can be recovered from; two cannot.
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
