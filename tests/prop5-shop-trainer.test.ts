import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { schoolRespecOffer, skillTrainHelp, spellLessonSummary } from '../src/townui';
import { S } from '../src/strings';

const read = (p: string): string => readFileSync(resolve(__dirname, '..', p), 'utf8');

describe('PROP5 - shop and trainer clarity (Prophecia lesson 5)', () => {
  it('explains spells at the moment of need from live SPELLS numbers', () => {
    const fireball = spellLessonSummary(1);
    expect(fireball).toContain('Damage 18–28');
    expect(fireball).toContain('radius 2');
    expect(fireball).toContain('Mana 14');
    const ignite = spellLessonSummary(3);
    expect(ignite).toContain('Burn 6s');
    expect(ignite).toContain('Mana 8');
    const heal = spellLessonSummary(7);
    expect(heal).toContain('Heals 20–28');
    expect(spellLessonSummary(9999)).toBe('');
  });

  it('explains what each training rank gives and prices the school respec', () => {
    expect(skillTrainHelp(0)).toMatch(/Blade.*\+5% weapon damage/);
    expect(skillTrainHelp(1)).toMatch(/Guard.*absorb/);
    expect(skillTrainHelp(2)).toMatch(/Sorcery.*\+4 spell power/);
    expect(skillTrainHelp(9)).toBe('');

    expect(schoolRespecOffer({ level: 5, classSkills: {}, skillRespecs: 0 })).toEqual({ cost: 500, spent: 0, can: false });
    expect(schoolRespecOffer({ level: 5, classSkills: { a: 2, b: 1 }, skillRespecs: 0 })).toEqual({ cost: 500, spent: 3, can: true });
    expect(schoolRespecOffer({ level: 5, classSkills: { a: 2 }, skillRespecs: 1 })).toEqual({ cost: 1000, spent: 2, can: true });
  });

  it('school purchases go through an explicit confirm panel and expose the respec button', () => {
    const src = read('src/townui.ts');
    const start = src.indexOf('private renderSchool(');
    const end = src.indexOf('// ---- Interactive Dark Fantasy Lore', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const school = src.slice(start, end);
    // Clicking a trainer offer must not spend gold directly; it arms the confirmation panel.
    expect(school).not.toContain("this.cmd('learn'");
    expect(school).not.toContain("this.cmd('train'");
    expect(school).not.toContain("this.cmd('respec'");
    expect(school).toContain("this.pendingSchool = { kind: 'learn', v: s }");
    expect(school).toContain("this.pendingSchool = { kind: 'train', v: k }");
    expect(school).toContain("this.pendingSchool = { kind: 'respec' }");
    expect(school).toContain('schoolRespecOffer(h)');
    expect(school).toContain('schoolConfirm(sim, h)');

    const confirm = src.slice(src.indexOf('private schoolConfirm('), start);
    expect(confirm).toContain("this.cmd('learn', p.v)");
    expect(confirm).toContain("this.cmd('train', p.v)");
    expect(confirm).toContain("this.cmd('respec')");
    expect(confirm).toContain('ok.disabled = short > 0');
    expect(confirm).toContain('school-confirm-ok');
  });

  it('shop labels Buy/Sell headings and warns when gold is short', () => {
    const src = read('src/townui.ts');
    expect(src).toContain('${S.town.shelf} · ${S.town.buyTag}');
    expect(src).toContain('${S.town.yourPack} · ${S.town.sellTag}');
    expect(src).toContain("tray.append(el('p', 'trade-warn', S.town.notEnough.replace('{n}', String(-t.after))))");
    expect(S.town.buyTag).toBe('Buy');
    expect(S.town.sellTag).toBe('Sell');
    expect(S.town.notEnough).toContain('{n}');
    expect(S.town.needMore).toContain('{n}');
    expect(S.town.learnConfirm).toContain('{spell}');
    expect(S.town.trainConfirm).toContain('{rank}');
    expect(S.town.respecConfirm).toContain('{points}');
  });

  it('school modal scrolls as one sheet instead of clipping sections', () => {
    const css = read('src/townstyle.css');
    expect(css).toMatch(/\.sheet\.town\.town--school\s*\{[^}]*overflow-y:\s*auto/);
    expect(css).toMatch(/\.sheet\.town\.town--school\s*>\s*:not\(\.sheet-head\)\s*\{[^}]*flex:\s*0 0 auto/);
    expect(css).toMatch(/\.sheet\.town--school\s+\.school-confirm\s*\{/);
    expect(css).toMatch(/\.trade-warn\s*\{/);
  });
});
