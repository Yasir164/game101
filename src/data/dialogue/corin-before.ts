import type { Conversation } from '../../story/types';
import { CORIN } from '../corin';
import { PARTY } from '../party';

/**
 * Scene 2, before the fight. Every path hints at what reaches Corin (the lighthouse,
 * his fear, being alone) and what does not (being called a coward, their teacher).
 */
export const CORIN_BEFORE: Conversation = {
  cast: [...PARTY, CORIN],
  start: 'road',
  passages: {
    road: {
      lines: [
        { text: 'The old road. Three more lamps have gone dark since sunset.' },
        { speaker: 'Wren', text: "There. Someone's up on the ladder." },
        { text: 'Corin pinches out the flame with two fingers. His hands are shaking.' },
        { speaker: 'Corin', text: 'Go home. Both of you.' },
      ],
      replies: [
        { text: 'So it was you. Traitor.', to: 'accuse', set: { corinApproach: 'accused' } },
        { text: 'Corin, your hands. What happened to you?', to: 'listen', set: { corinApproach: 'listened' } },
        { text: 'Why are you putting out the lamps?', to: 'question', set: { corinApproach: 'questioned' } },
      ],
    },
    listen: {
      lines: [
        { text: 'For a moment he looks like he might climb down.' },
        { speaker: 'Corin', text: 'I went up to the lighthouse. I saw what the light is for.' },
        { speaker: 'Corin', text: "I haven't slept since. And who would believe me? So I'll finish it on my own." },
      ],
      to: 'standoff',
    },
    question: {
      lines: [
        { speaker: 'Corin', text: "Because of what's in the lighthouse. Don't ask me. Don't go near it." },
        { speaker: 'Corin', text: 'Nine lamps left, and only me to do it.' },
        { speaker: 'Wren', text: "He keeps looking over his shoulder. That isn't anger." },
      ],
      to: 'standoff',
    },
    accuse: {
      lines: [
        { speaker: 'Corin', text: "Traitor. Coward. I've heard them all today. Do you think one more will stop me?" },
        { speaker: 'Corin', text: "You weren't up at the lighthouse. Nobody was. Only me." },
        { speaker: 'Wren', text: "He's shaking. Look at him." },
      ],
      to: 'standoff',
    },
    standoff: {
      lines: [
        { speaker: 'Apprentice', text: 'If our teacher were here...' },
        { speaker: 'Corin', text: "Don't. Don't you dare bring our teacher into this." },
        { text: 'He jumps down and lifts the long brass snuffer like a spear.' },
        { speaker: 'Wren', text: "He doesn't want to fight us. If we find the right words, he might stop." },
      ],
    },
  },
};
