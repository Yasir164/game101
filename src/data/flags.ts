import type { Outcome } from '../battle/types';

/** Everything the story remembers. A missing flag means it has not happened yet. */
export interface StoryFlags {
  /** How you first spoke to Corin on the old road. */
  readonly corinApproach?: 'listened' | 'questioned' | 'accused';
  /** How the fight with Corin ended. */
  readonly corin?: Outcome;
}
