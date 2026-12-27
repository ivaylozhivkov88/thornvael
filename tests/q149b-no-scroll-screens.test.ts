import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildHeroClassSkillsView, renderClassSkillsHtml } from '../src/skillsscreen';
import { scrollAffordanceState } from '../src/ui/scroll-affordance';
import type { HeroState } from '../src/sim/hero';

const ROOT = resolve(__dirname, '..');
const read = (p: string): string => readFileSync(resolve(ROOT, p), 'utf8');
const css = read('src/styles/q149b-no-scroll.css');
const mainTs = read('src/main.ts');
const skillsTs = read('src/skillsscreen.ts');
const pauseTs = read('src/pausemenu.ts');
const codexTs = read('src/codexui.ts');
const affTs = read('src/ui/scroll-affordance.ts');
const heroTs = read('src/heroui.ts');

function bodyOf(rule: string): string {
  const at = css.indexOf(rule);
  expect(at, `missing CSS rule: ${rule}`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
}

describe('Q149b: screens fit without vertical scroll on desktop', () => {
  it('loads the no-scroll stylesheet after the base CSS (so its overrides win)', () => {
    expect(mainTs).toContain('import "./style.css";\nimport "./styles/q149b-no-scroll.css";');
    expect(mainTs.indexOf('import "./styles/q149b-no-scroll.css"')).toBeGreaterThan(mainTs.indexOf('import "./style.css"'));
    expect(mainTs).toContain('installScrollAffordance();');
  });

  it('Skills: one branch tab at a time, active branch only, 3-column card grid', () => {
    expect(skillsTs).toContain('q149-branch-tabs');
    expect(skillsTs).toContain('data-q149-tab');
    expect(skillsTs).toContain('is-tab-hidden');
    expect(skillsTs).toContain('q149-scroll-hint');
    expect(skillsTs).toContain('selectBranch(');
    expect(skillsTs).toContain('layoutCards(');
    expect(bodyOf('.q149-skills-panel .q149-nodes {')).toMatch(/grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    expect(bodyOf('.q149-skills-panel .q149-branch.is-tab-hidden {')).toMatch(/display:\s*none/);
    expect(bodyOf('.q149-branch-tab {')).toMatch(/min-height:\s*40px/);
    expect(bodyOf('.q149-skills-panel .q149-desc {')).toMatch(/font-size:\s*13px/);
    // Cards keep their natural height on desktop; equal-height + spill only applied when a branch scrolls.
    expect(css).toMatch(/\.q149-skills-panel \.q149-node \{[^}]*height:\s*var\(--q149-card-h, auto\);[^}]*margin-bottom:\s*var\(--q149-spill, 0px\);/s);
  });

  it('renderClassSkillsHtml exposes branch tabs and hides only the inactive branches', () => {
    const hero = { cls: 0, level: 8, skillPoints: 2, classSkills: {} } as unknown as HeroState;
    const view = buildHeroClassSkillsView(hero)!;
    const html = renderClassSkillsHtml(view, { baseUrl: '/thornvael/', activeBranch: 'Guardian' });
    const tabs = html.match(/class="q149-branch-tab[^"]*"[^>]*data-q149-tab="[^"]+"/g) ?? [];
    expect(tabs.length).toBe(view.branches.length);
    expect(html).toContain('data-q149-tab="Berserker"');
    expect(html).toContain('data-q149-tab="Guardian"');
    expect(html).toContain('data-q149-tab="Warlord"');
    expect(html).toMatch(/class="q149-branch-tab is-active"[^>]*data-q149-tab="Guardian"/);
    // 12 nodes still rendered in the DOM (only the non-active branches are hidden by CSS).
    expect((html.match(/<article class="q149-node/g) ?? []).length).toBe(view.branches.flatMap((b) => b.nodes).length);
    expect(html).toMatch(/class="q149-branch is-tab-hidden" data-branch="Berserker"/);
    expect(html).toMatch(/class="q149-branch" data-branch="Guardian"/);
    expect(html).toContain('class="q149-scroll-hint"');
    // Default falls back to the first branch.
    const def = renderClassSkillsHtml(view);
    expect(def).toMatch(/class="q149-branch-tab is-active"[^>]*data-q149-tab="Berserker"/);
  });

  it('Skills: layoutCards distributes the spill so the list ends on a whole-card boundary', () => {
    expect(skillsTs).toMatch(/const spill = Math\.max\(0,\s*avail \/ cap - cardH - gap\)/);
    expect(skillsTs).toContain("grid.style.setProperty('--q149-spill'");
    expect(skillsTs).toContain("grid.style.setProperty('--q149-card-h'");
    expect(skillsTs).toContain('branches.scrollTop = 0;');
  });

  it('Pause Settings / Controls / Codex are tabbed and Achievements + spells are paginated', () => {
    expect(pauseTs).toContain("'pause-tabbar'");
    expect(pauseTs).toContain('pause-tab-hidden');
    // Settings: 4 tabs
    expect(pauseTs).toContain("{ id: 'audio', label: '🔊 Audio' }");
    expect(pauseTs).toContain("{ id: 'display', label: '🖥 Display & Graphics' }");
    expect(pauseTs).toContain("{ id: 'gameplay', label: '🎮 Gameplay & Camera' }");
    expect(pauseTs).toContain("{ id: 'assists', label: '✨ Gameplay Assists' }");
    // Controls: 6 top tabs + two gamepad sub-tabs
    for (const id of ['movement', 'gamepad', 'belt', 'panels', 'combat', 'keybinds']) {
      expect(pauseTs).toContain(`{ id: '${id}', label:`);
    }
    expect(pauseTs).toContain('pause-subtabbar');
    expect(pauseTs).toContain('dataset.gamepadSub');
    expect(pauseTs).toContain('pause-hotkey-table--rebind');
    // Pause codex: lore / spells tabs + pager
    expect(pauseTs).toContain("{ id: 'lore', label: '📚 Lore & Rules' }");
    expect(pauseTs).toContain("{ id: 'spells', label: '✨ Spells & Spheres' }");
    expect(pauseTs).toContain('createPager');
    expect(pauseTs).toContain('dataset.pausePage');
    expect(pauseTs).toContain('this.achPage = next;');
    expect(pauseTs).toContain('this.spellPage = next;');
    expect(bodyOf('.pause-tab-hidden {')).toMatch(/display:\s*none\s*!important/);
    expect(bodyOf('.pause-tabbar,')).toMatch(/display:\s*flex/);
    // Keybind rows drop secondary detail on short screens so 1280x720 fits too.
    expect(css).toMatch(/@media \(max-height: 760px\)\s*\{[\s\S]*?\.pause-rebind-container \.pause-hotkey-detail\s*\{\s*display:\s*none;/);
  });

  it('Codex sheet: wider, category tabs, paginated grid + lore lists, hidden pages not displayed', () => {
    expect(bodyOf('body .sheet.codex-sheet {')).toMatch(/width:\s*min\(1100px,\s*94vw\)/);
    expect(bodyOf('body .sheet.codex-sheet {')).toMatch(/transform:\s*none/);
    expect(codexTs).toContain('private paginate(');
    expect(codexTs).toContain("pager.className = 'codex-pager'");
    expect(codexTs).toContain('this.page = 0;');
    expect(codexTs).toMatch(/const cols = vw <= 700 \? 2 : vw >= 1100 \? 4 : 3;/);
    expect(codexTs).toMatch(/const rows = vh >= 880 \? 3 : 2;/);
    expect(codexTs).toContain('card.hidden = i < start || i >= start + perPage;');
    expect(codexTs).toMatch(/const lorePerPage = vw <= 700 \? 2 : vh >= 880 \? 6 : 4;/);
    for (const sel of ['.grail-card[hidden]', '.codex-lore-entry[hidden]', '.codex-spell-card[hidden]', '.pause-ach-row[hidden]']) {
      expect(css).toContain(sel);
    }
    expect(bodyOf('.grail-card[hidden],')).toContain('display: none !important');
    expect(bodyOf('body .sheet.codex-sheet .codex-lore-list {')).toMatch(/grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  });

  it('Inventory / Stats and Shop / Tavern fit 1024..1366 via compact desktop rules', () => {
    // D2 split compact two-column composition between 901 and 1180 px
    expect(css).toMatch(/@media \(min-width: 901px\) and \(max-width: 1180px\)\s*\{[\s\S]*?body #sheet\.sheet \.hero-workspace\s*\{[\s\S]*?grid-template-areas:\s*"gear portrait"\s*"belt portrait"\s*"pack portrait";/);
    expect(css).toMatch(/body #char-sheet\.sheet \.hero-char-cols\s*\{\s*grid-template-columns:\s*minmax\(0,\s*0\.9fr\)\s*minmax\(0,\s*1\.1fr\);/);
    // Shop: 28 shelf slots in 4 columns, full height shelf panel without inner scroll
    expect(css).toMatch(/\.sheet\.town--shop \.grid\.shelf\s*\{\s*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\);/);
    expect(css).toMatch(/\.sheet\.town--tavern \.quest-panel \.lines\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/);
  });

  it('keeps body typography readable (no font sizes below 10.5px in the Q149b stylesheet)', () => {
    const sizes = [...css.matchAll(/font-size:\s*([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(5);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(10.5);
    // Main readable copy stays at 12.5-13px or larger.
    expect(bodyOf('.q149-skills-panel .q149-desc {')).toMatch(/font-size:\s*13px/);
    expect(bodyOf('body .sheet.codex-sheet .codex-lore-text {')).toMatch(/font-size:\s*13px/);
    expect(bodyOf('.pause-ach-body .pause-ach-row {')).toMatch(/font-size:\s*13px/);
  });
});

describe('Q149b: small-screen scroll affordance (whole cards/rows)', () => {
  it('installs observers and marks overflow / scrolled-to-end regions', () => {
    expect(affTs).toContain("el.classList.toggle('q149b-overflow', overflowing)");
    expect(affTs).toContain("el.classList.toggle('q149b-at-end', atEnd)");
    expect(affTs).toContain('new MutationObserver(schedule)');
    expect(affTs).toContain("window.addEventListener('resize', schedule");
    for (const region of [
      '.q149-branches',
      '#sheet-body',
      '#char-sheet-body',
      '.pause-body',
      '.codex-grid',
      '.codex-lore-list',
      '.grimoire-page',
      '.town .scroll-box',
      '#quest-modal',
    ]) {
      expect(affTs, `scroll region ${region}`).toContain(`'${region}'`);
    }
  });

  it('scrollAffordanceState reports overflow and at-end correctly', () => {
    expect(scrollAffordanceState({ scrollHeight: 600, clientHeight: 600, scrollTop: 0 })).toEqual({ overflows: false, atEnd: false });
    expect(scrollAffordanceState({ scrollHeight: 600, clientHeight: 600, scrollTop: 0 }).overflows).toBe(false);
    expect(scrollAffordanceState({ scrollHeight: 601, clientHeight: 600, scrollTop: 0 })).toEqual({ overflows: false, atEnd: false });
    expect(scrollAffordanceState({ scrollHeight: 900, clientHeight: 600, scrollTop: 0 })).toEqual({ overflows: true, atEnd: false });
    expect(scrollAffordanceState({ scrollHeight: 900, clientHeight: 600, scrollTop: 297 })).toEqual({ overflows: true, atEnd: false });
    expect(scrollAffordanceState({ scrollHeight: 900, clientHeight: 600, scrollTop: 300 }).atEnd).toBe(true);
    expect(scrollAffordanceState({ scrollHeight: 900, clientHeight: 0, scrollTop: 0 })).toEqual({ overflows: false, atEnd: false });
  });

  it('uses scroll snap + fade mask instead of a heavy scrollbar on small screens', () => {
    expect(css).toMatch(/@media \(max-width: 900px\), \(max-height: 520px\)\s*\{[\s\S]*?scroll-snap-type:\s*y proximity;/);
    expect(css).toContain('scroll-snap-align: start;');
    expect(css).toMatch(/\.q149b-overflow:not\(\.q149b-at-end\)\s*\{[\s\S]*?mask-image:\s*linear-gradient\(to bottom,\s*#000 0,\s*#000 calc\(100% - 38px\),\s*transparent 100%\)/);
    expect(css).toMatch(/\.q149b-overflow::-webkit-scrollbar\s*\{\s*width:\s*6px;/);
    // Skills scroll hint pill appears only when the list overflows and is not at the end.
    expect(css).toMatch(/\.q149-branches\.q149b-overflow:not\(\.q149b-at-end\) ~ \.q149-scroll-hint\s*\{\s*display:\s*block;/);
    // Mobile skills: one column, 44px branch tabs.
    expect(css).toMatch(/@media \(max-width: 820px\), \(pointer: coarse\)\s*\{[\s\S]*?\.q149-skills-panel \.q149-nodes\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\);/);
  });
});

describe('Q149b: phone / landscape hero sheets (Stats | Inventory tabs)', () => {
  it('shows one full-width hero sheet at a time on compact viewports with a Stats | Inventory tab bar', () => {
    expect(heroTs).toContain('compactSheetViewport()');
    expect(heroTs).toMatch(/window\.innerWidth <= 900 \|\| window\.innerHeight <= 520/);
    expect(heroTs).toContain("'sheet-switch-tabs'");
    expect(heroTs).toContain('sheet-tab-stats');
    expect(heroTs).toContain('sheet-tab-inventory');
    // Opening one half on a compact viewport closes the other, so the two panels never overlap.
    expect(heroTs).toMatch(/openInventory\(\): void \{[\s\S]*?if \(this\.compactSheetViewport\(\) && this\.isStatsOpen\) \{\s*this\.closeStats\(\);\s*\}/);
    expect(heroTs).toMatch(/openStats\(\): void \{[\s\S]*?if \(this\.compactSheetViewport\(\) && this\.isInventoryOpen\) \{\s*this\.closeInventory\(\);\s*\}/);

    // CSS: tab bar hidden on desktop, visible on phones/landscape; both sheets full-viewport and unclipped.
    expect(bodyOf('.sheet-switch-tabs {')).toMatch(/display:\s*none/);
    expect(css).toMatch(/@media \(max-width: 900px\), \(max-height: 520px\)\s*\{[\s\S]*?\.sheet-switch-tabs\s*\{[\s\S]*?display:\s*flex;/);
    expect(css).toMatch(/body #sheet\.sheet,\s*body #char-sheet\.sheet\s*\{[\s\S]*?width:\s*100vw;[\s\S]*?max-width:\s*100vw;[\s\S]*?height:\s*100dvh;[\s\S]*?transform:\s*none;/);
    expect(bodyOf('.sheet-tab-btn {')).toMatch(/min-height:\s*40px/);
    // Landscape: three compact inventory columns with the large portrait filling the height.
    expect(css).toMatch(/@media \(max-height: 520px\) and \(orientation: landscape\) and \(max-width: 1180px\)\s*\{[\s\S]*?body #sheet\.sheet \.hero-workspace\s*\{[\s\S]*?grid-template-areas:\s*"gear belt portrait"\s*"gear pack portrait";/);
    // Hero sheet bodies must not use scroll-snap (it breaks drag auto-scroll / scrollIntoView on detail actions).
    expect(css).not.toMatch(/scroll-snap-type:\s*y proximity;[\s\S]{0,400}#sheet-body/);
    const snapBlock = css.slice(css.indexOf('@media (max-width: 900px), (max-height: 520px) {\n  /* Snap only'));
    const snapEnd = snapBlock.indexOf('}', snapBlock.indexOf('scroll-snap-align: start;'));
    const snapRules = snapBlock.slice(0, snapEnd).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(snapRules).not.toContain('#sheet-body');
    expect(snapRules).not.toContain('#char-sheet-body');
    expect(snapRules).not.toContain('.town .trade-layout');
  });

  it('avoids vertical scrolling on desktop 720p/1080p for Skills, Stats, and Inventory', () => {
    const styleCss = read('src/style.css');
    const townCss = read('src/townstyle.css');
    expect(css).toMatch(/@media \(min-width: 821px\) and \(min-height: 700px\)[\s\S]*?\.q149-skills-panel \.q149-branches\s*\{\s*overflow-y:\s*hidden;/);
    expect(styleCss).toMatch(/@media \(min-width: 1181px\) and \(min-height: 700px\)[\s\S]*?body #char-sheet\.sheet > #char-sheet-body,\s*body #sheet\.sheet > #sheet-body\s*\{\s*overflow-y:\s*hidden;/);
    // Shop Shelf · Buy scroll-box suppresses horizontal scrollbars and keeps grid/cells constrained.
    expect(townCss).toMatch(/\.sheet\.town--shop \.scroll-box\s*\{[^}]*min-width:\s*0;[^}]*overflow-x:\s*hidden;/);
    expect(townCss).toMatch(/\.sheet\.town--shop \.scroll-wrap\s*\{[^}]*min-width:\s*0;/);
    expect(townCss).toMatch(/\.sheet:is\(\.town--shop,\s*\.town--tavern\)\s*\.grid\s*\{[^}]*min-width:\s*0;/);
    expect(css).toMatch(/\.sheet\.town--shop \.grid\.shelf\s*\{[^}]*min-width:\s*0;\s*width:\s*100%;/);
  });
});
