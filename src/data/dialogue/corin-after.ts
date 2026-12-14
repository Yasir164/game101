import type { Conversation } from '../../story/types';
import { CORIN } from '../corin';
import { PARTY } from '../party';

/** Scene 2, after the fight. What is said depends on how it ended and how it began. */
export const CORIN_AFTER: Conversation = {
  cast: [...PARTY, CORIN],
  start: 'after',
  passages: {
    after: {
      lines: [
        { when: { corin: 'won' }, text: 'The snuffer rolls into the ditch. Corin does not reach for it.' },
        { when: { corin: 'won', corinApproach: 'accused' }, speaker: 'Corin', text: 'Go on, then. Call me a traitor again.' },
        { when: { corin: 'won', corinApproach: 'listened' }, speaker: 'Corin', text: 'You asked what happened to me. Then you did this.' },
        { when: { corin: 'won' }, speaker: 'Corin', text: "Light your lamps. But go up there and look first. Then tell me I was wrong." },

        { when: { corin: 'lost' }, text: 'You wake at the side of the road. Every lamp in sight is dark.' },
        { when: { corin: 'lost' }, speaker: 'Wren', text: 'He put his coat over us before he left. Who does that?' },
        { when: { corin: 'lost', corinApproach: 'accused' }, speaker: 'Wren', text: "Not a traitor. I don't think so, anyway." },
        { when: { corin: 'lost', corinApproach: 'listened' }, speaker: 'Wren', text: "He said he was sorry. He said you were the only one who asked." },

        { when: { corin: 'talked' }, text: 'Corin sits down in the road, all at once, as if his strings were cut.' },
        { when: { corin: 'talked', corinApproach: 'accused' }, speaker: 'Corin', text: 'You called me a traitor. And then you stayed and listened anyway.' },
        { when: { corin: 'talked', corinApproach: 'listened' }, speaker: 'Corin', text: 'You were the first person to ask what happened.' },
        { when: { corin: 'talked' }, speaker: 'Corin', text: 'There was a voice inside the light. It knew my name.' },
        { when: { corin: 'talked' }, speaker: 'Corin', text: "I'm coming with you. I don't want to. But I'm coming." },

        { speaker: 'Wren', text: 'The lighthouse, then.' },
      ],
    },
  },
};
