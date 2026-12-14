import { describe, expect, it } from 'vitest';
import type { Enemy, Outcome } from '../src/battle/types';
import { CORIN, corinFor } from '../src/data/corin';
import { PARTY } from '../src/data/party';
import { seeded } from './helpers';
import { attacker, masher, planner, playToTheEnd, talker, type Player } from './players';

const GOOD = ['what-did-you-see', 'you-are-scared', 'we-can-help'];
const BAD = ['coward', 'teacher-ashamed'];
const BATTLES = 1000;

/** Percentage of battles that end each way. The seeds are fixed, so this never varies between runs. */
function results(player: Player, corin: Enemy = CORIN): Record<Outcome, number> {
  const percent: Record<Outcome, number> = { won: 0, lost: 0, talked: 0 };
  for (let seed = 0; seed < BATTLES; seed++) {
    percent[playToTheEnd(PARTY, [corin], player, seeded(seed)).outcome!] += 100 / BATTLES;
  }
  return percent;
}

describe('the Corin battle', () => {
  it('can end all three ways', () => {
    expect(results(planner).won).toBeGreaterThan(0);
    expect(results(masher).lost).toBeGreaterThan(0);
    expect(results(talker(GOOD)).talked).toBeGreaterThan(0);
  });

  it('rewards reading the plan', () => {
    const [masherWins, attackerWins, plannerWins] = [masher, attacker, planner].map((player) => results(player).won);
    expect(masherWins).toBeLessThan(30);
    expect(attackerWins).toBeLessThan(80);
    expect(plannerWins).toBeGreaterThan(85);
  });

  it.each([
    ['listened', 2],
    ['questioned', 1],
    ['accused', 0],
  ] as const)('if you %s, he forgives %i bad topics', (corinApproach, forgiven) => {
    const corin = corinFor({ corinApproach });
    for (let mistakes = 0; mistakes <= 2; mistakes++) {
      const { talked } = results(talker([...BAD.slice(0, mistakes), ...GOOD]), corin);
      if (mistakes <= forgiven) expect(talked).toBeGreaterThan(90);
      else expect(talked).toBe(0);
    }
  });
});
