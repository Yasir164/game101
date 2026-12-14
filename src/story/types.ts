import type { Fighter } from '../battle/types';
import type { StoryFlags } from '../data/flags';

export interface Line {
  /** A name from the conversation's cast. Left out for narration. */
  readonly speaker?: string;
  readonly text: string;
  /** Only said if every one of these flags matches. */
  readonly when?: StoryFlags;
}

export interface Reply {
  readonly text: string;
  readonly to: string;
  readonly set?: StoryFlags;
}

/** Some lines, then either a choice, the next passage, or the end. */
export interface Passage {
  readonly lines: readonly Line[];
  readonly replies?: readonly Reply[];
  readonly to?: string;
}

export interface Conversation {
  readonly cast: readonly Fighter[];
  readonly start: string;
  readonly passages: Readonly<Record<string, Passage>>;
}
