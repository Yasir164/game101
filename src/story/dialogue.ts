import type { StoryFlags } from '../data/flags';
import type { Conversation, Line, Passage } from './types';

/** What the player is looking at right now. */
export type Moment =
  | { readonly kind: 'line'; readonly line: Line }
  | { readonly kind: 'choice'; readonly options: readonly string[] }
  | { readonly kind: 'end' };

/** Walks through a conversation. Knows nothing about drawing or keys. */
export class DialogueRunner {
  private passage: Passage;
  private index = 0;

  constructor(
    private readonly conversation: Conversation,
    private currentFlags: StoryFlags,
  ) {
    this.passage = this.find(conversation.start);
    this.skipHidden();
  }

  get flags(): StoryFlags {
    return this.currentFlags;
  }

  get moment(): Moment {
    const line = this.passage.lines[this.index];
    if (line) return { kind: 'line', line };
    const { replies } = this.passage;
    return replies ? { kind: 'choice', options: replies.map((reply) => reply.text) } : { kind: 'end' };
  }

  /** Moves past the current line. */
  next(): void {
    if (this.moment.kind !== 'line') return;
    this.index += 1;
    this.skipHidden();
  }

  choose(option: number): void {
    const reply = this.moment.kind === 'choice' ? this.passage.replies?.[option] : undefined;
    if (!reply) return;
    this.currentFlags = { ...this.currentFlags, ...reply.set };
    this.enter(reply.to);
  }

  private enter(id: string): void {
    this.passage = this.find(id);
    this.index = 0;
    this.skipHidden();
  }

  /** Steps over lines that do not apply, and on to the next passage when this one runs out. */
  private skipHidden(): void {
    const { lines, replies, to } = this.passage;
    while (this.index < lines.length && !matches(lines[this.index]!, this.currentFlags)) this.index += 1;
    if (this.index >= lines.length && !replies && to) this.enter(to);
  }

  private find(id: string): Passage {
    const passage = this.conversation.passages[id];
    if (!passage) throw new Error(`No passage called "${id}"`);
    return passage;
  }
}

function matches({ when = {} }: Line, flags: StoryFlags): boolean {
  return Object.entries(when).every(([name, value]) => flags[name as keyof StoryFlags] === value);
}
