import { describe, expect, it } from 'vitest';
import type { Outcome } from '../src/battle/types';
import { CORIN } from '../src/data/corin';
import { PARTY } from '../src/data/party';
import { seeded } from './helpers';
import { attacker, masher, planner, playToTheEnd, talker, type Player } from './players';

const GOOD = ['what-did-you-see', 'you-are-scared', 'we-can-help'];
const BATTLES = 1000;

/** Percentage of battles that end each way. The seeds are fixed, so this never varies between runs. */
function results(player: Player): Record<Outcome, number> {
  const percent: Record<Outcome, number> = { won: 0, lost: 0, talked: 0 };
  for (let seed = 0; seed < BATTLES; seed++) {
    percent[playToTheEnd(PARTY, [CORIN], player, seeded(seed)).outcome!] += 100 / BATTLES;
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

  it('rewards knowing what to say: one mistake is fine, two are not', () => {
    expect(results(talker(GOOD)).talked).toBeGreaterThan(95);
    expect(results(talker(['coward', ...GOOD])).talked).toBeGreaterThan(90);
    expect(results(talker(['coward', 'teacher-ashamed', ...GOOD])).talked).toBe(0);
  });
});
