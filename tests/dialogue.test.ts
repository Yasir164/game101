import { describe, expect, it } from 'vitest';
import { CORIN_AFTER } from '../src/data/dialogue/corin-after';
import { CORIN_BEFORE } from '../src/data/dialogue/corin-before';
import type { StoryFlags } from '../src/data/flags';
import { PARTY } from '../src/data/party';
import { DialogueRunner } from '../src/story/dialogue';
import type { Conversation } from '../src/story/types';

/** Plays a conversation, always giving the listed replies, and returns everything that was said. */
function transcript(conversation: Conversation, flags: StoryFlags = {}, replies: number[] = []) {
  const runner = new DialogueRunner(conversation, flags);
  const said: string[] = [];
  const left = [...replies];
  while (runner.moment.kind !== 'end') {
    if (said.length > 200) throw new Error('This conversation never ends');
    if (runner.moment.kind === 'line') {
      said.push(runner.moment.line.text);
      runner.next();
    } else {
      runner.choose(left.shift() ?? 0);
    }
  }
  return { said, flags: runner.flags };
}

describe('DialogueRunner', () => {
  const small: Conversation = {
    cast: PARTY,
    start: 'a',
    passages: {
      a: {
        lines: [{ text: 'Hello' }, { text: 'You won', when: { corin: 'won' } }],
        replies: [
          { text: 'Left', to: 'b', set: { corinApproach: 'listened' } },
          { text: 'Right', to: 'c' },
        ],
      },
      b: { lines: [{ text: 'Listened', when: { corinApproach: 'listened' } }], to: 'c' },
      c: { lines: [{ text: 'Both', when: { corin: 'won', corinApproach: 'listened' } }, { text: 'Bye' }] },
    },
  };

  it('follows replies and remembers what they set', () => {
    expect(transcript(small, {}, [0])).toEqual({ said: ['Hello', 'Listened', 'Bye'], flags: { corinApproach: 'listened' } });
    expect(transcript(small, {}, [1])).toEqual({ said: ['Hello', 'Bye'], flags: {} });
  });

  it('only says a line when every flag matches, and keeps earlier flags', () => {
    expect(transcript(small, { corin: 'won' }, [0])).toEqual({
      said: ['Hello', 'You won', 'Listened', 'Both', 'Bye'],
      flags: { corin: 'won', corinApproach: 'listened' },
    });
  });

  it('ignores a press that does not fit the moment', () => {
    const runner = new DialogueRunner(small, {});
    runner.choose(0);
    expect(runner.moment).toMatchObject({ kind: 'line', line: { text: 'Hello' } });
    runner.next();
    runner.next();
    runner.choose(99);
    expect(runner.moment).toEqual({ kind: 'choice', options: ['Left', 'Right'] });
  });
});

describe.each([
  ['before', CORIN_BEFORE],
  ['after', CORIN_AFTER],
])('the Corin scene (%s)', (_name, { cast, start, passages }) => {
  it('only leads to passages that exist, and uses all of them', () => {
    const leadsTo = Object.values(passages).flatMap((p) => [...(p.replies ?? []).map((r) => r.to), ...(p.to ? [p.to] : [])]);
    expect(new Set([start, ...leadsTo])).toEqual(new Set(Object.keys(passages)));
  });

  it('only has speakers from its cast', () => {
    const names = cast.map((fighter) => fighter.name);
    const speakers = Object.values(passages).flatMap((p) => p.lines.flatMap((line) => line.speaker ?? []));
    expect(speakers.filter((name) => !names.includes(name))).toEqual([]);
  });
});

describe('what the Corin scene remembers', () => {
  const approaches = [0, 1, 2].map((reply) => transcript(CORIN_BEFORE, {}, [reply]));

  it('sets a different approach for each opening reply', () => {
    expect(approaches.map(({ flags }) => flags.corinApproach)).toEqual(['accused', 'listened', 'questioned']);
  });

  it('hints at the lighthouse, his fear and their teacher whichever way you open', () => {
    for (const { said } of approaches) {
      const all = said.join(' ');
      expect(all).toContain('lighthouse');
      expect(all).toContain('shaking');
      expect(all).toContain("Don't you dare bring our teacher into this");
    }
  });

  it('says something different after every mix of opening and ending', () => {
    const endings = (['won', 'lost', 'talked'] as const).flatMap((corin) =>
      approaches.map(({ flags }) => transcript(CORIN_AFTER, { ...flags, corin }).said.join('|')),
    );
    expect(new Set(endings).size).toBe(9);
  });
});
