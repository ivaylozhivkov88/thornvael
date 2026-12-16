import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { raisedDeedRecap } from '../src/campaign-flags';
import { afterMission, newRecord, type CampaignRecord } from '../src/flow';

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const last = { text: '', up: 3, size: 4, gold: 50 };
const hero = { cls: 0, female: false };

const withFlags = (flags: Record<string, boolean>): CampaignRecord => {
  const rec = newRecord(campaign, hero, 1);
  const unlocked = [
    ...new Set([
      ...rec.progress.unlocked,
      'm24-pledge-at-oakhaven',
      'm45-crown-of-order',
      'm46-ember-reckoning',
    ]),
  ];
  return { ...rec, progress: { ...rec.progress, unlocked, flags: { ...flags }, flagsV: 1 } };
};

describe('T-035 piece 5: the final endings list the choices standing in the ledger', () => {
  it('recap keeps registry order and only flags actually raised', () => {
    const recap = raisedDeedRecap({ flags: { 'm46-doused-conduits': true, 'm01-rescued-watchman': true, 'm02-forced-march': false } });
    expect(recap).toHaveLength(2);
    expect(recap[0]).toMatch(/wounded watchman/);
    expect(recap[1]).toMatch(/both magma conduits/);
  });

  it('Crown of Order ending appends every earlier choice once and no duplicate of this win deed', () => {
    const rec = withFlags({ 'm01-rescued-watchman': true, 'm33-cracked-crypts': true, 'm45-shattered-anchors': true });
    const after = afterMission(campaign, rec, 'm45-crown-of-order', true, null, { ...last, branch: 1 });
    const text = after.last?.text ?? '';
    expect(text).toContain('The ledger remembers every choice:');
    expect(text).toContain('pulled clear; a veteran spearman took your banner');
    expect(text).toContain('reliquary crypts were cracked');
    expect(text.split('both resonance anchors were shattered first').length - 1).toBe(1);
  });

  it('Ember Reckoning ending recaps choices; ordinary missions never get the recap header', () => {
    const rec = withFlags({ 'm18-saved-grain': true, 'm43-held-crossroads': true });
    const ember = afterMission(campaign, rec, 'm46-ember-reckoning', true, null, { ...last, branch: 2 });
    expect(ember.last?.text).toContain('The ledger remembers every choice:');
    expect(ember.last?.text).toContain('grain rode north to the refugee camps');
    expect(ember.last?.text).toContain('crossroads held beside Tessa');

    const plain = afterMission(campaign, withFlags({ 'm18-saved-grain': true }), 'm24-pledge-at-oakhaven', true, null, last);
    expect(plain.last?.text ?? '').not.toContain('The ledger remembers every choice:');
  });
});
