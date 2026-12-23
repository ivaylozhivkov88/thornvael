import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const styleCss = readFileSync(resolve(root, 'src/style.css'), 'utf8');
const mainTs = readFileSync(resolve(root, 'src/main.ts'), 'utf8');
const heroUiTs = readFileSync(resolve(root, 'src/heroui.ts'), 'utf8');
const hudControllerTs = readFileSync(resolve(root, 'src/hud-controller.ts'), 'utf8');

function extractRule(css: string, selectorStart: string): string {
  const idx = css.indexOf(selectorStart);
  expect(idx, `Missing CSS block: ${selectorStart}`).toBeGreaterThanOrEqual(0);
  const open = css.indexOf('{', idx);
  let depth = 1;
  let pos = open + 1;
  while (pos < css.length && depth > 0) {
    if (css[pos] === '{') depth++;
    else if (css[pos] === '}') depth--;
    pos++;
  }
  return css.slice(idx, pos);
}

describe('Clean HUD with zero overlaps (feedback rows 2, 3, 6, 8, 10)', () => {
  it('shrinks #quest-compass to a tiny badge near #objectives, below #panel, hidden on open sheets/dialogs/menus', () => {
    const compassRule = extractRule(styleCss, '\n#quest-compass {');
    const zMatch = compassRule.match(/z-index:\s*(\d+)/);
    expect(Number(zMatch?.[1])).toBeLessThanOrEqual(12);
    expect(compassRule).toContain('max-width: 92px');
    expect(compassRule).toContain('transform: none');
    expect(styleCss).not.toMatch(/#quest-compass\s*\{[^}]*left:\s*50%\s*!important/);

    const panelRule = extractRule(styleCss, '#panel {\n  z-index:');
    const panelZ = Number(panelRule.match(/z-index:\s*(\d+)/)?.[1]);
    expect(panelZ).toBeGreaterThanOrEqual(65);

    expect(styleCss).toContain('body:has(#sheet:not([hidden])) #quest-compass');
    expect(styleCss).toContain('body:has(#char-sheet:not([hidden])) #quest-compass');
    expect(styleCss).toContain('body:has(#panel:not([hidden])) #quest-compass');
    expect(styleCss).toContain('body:has(#pause-menu:not([hidden])) #quest-compass');
    expect(styleCss).toContain('body:has(.q149-skills-modal:not([hidden])) #quest-compass');

    expect(mainTs).toContain('if (labelSpan) labelSpan.textContent = `${distTiles}m`;');
    expect(mainTs).toContain('const sheetOrMenuOpen =');
    expect(mainTs).toContain('target && heroPresent && alive(0) && !sheetOrMenuOpen && !hidden');
  });

  it('places #toast and #mission-dispatch in separate non-overlapping slots and suppresses Entering toasts', () => {
    const toastRule = extractRule(styleCss, '#toast {\n  z-index:');
    expect(toastRule).toContain('left: auto;');
    expect(toastRule).toContain('right:');
    expect(toastRule).toContain('transform: none;');
    expect(Number(toastRule.match(/z-index:\s*(\d+)/)?.[1])).toBeLessThan(16);

    const dispatchRule = extractRule(styleCss, '#mission-dispatch {');
    expect(dispatchRule).toContain('left: 50% !important;');
    expect(dispatchRule).toContain('transform: translateX(-50%) !important;');

    expect(mainTs).toMatch(/if\s*\(!action && \/\^\(\?:🚪\\s\*\)\?Entering\\b\/i\.test\(msg\.trim\(\)\)\)\s*return;/);
  });

  it('moves mana orb next to life orb in bottom-left, groups the loot/grail feed bottom-left above HUD and keeps toasts bottom-right', () => {
    expect(mainTs).toContain('const hudLeft = document.querySelector("#gothic-hud .hud-left");');
    expect(mainTs).toContain('const globeMana = document.getElementById("globe-mana");');
    expect(mainTs).toContain('hudLeft.append(globeMana);');

    const dropRule = extractRule(styleCss, '#drop-log {');
    expect(dropRule).toContain('left:');
    expect(dropRule).toContain('right: auto;');
    expect(dropRule).toContain('bottom: calc(var(--hud-h, 114px) + 8px);');
    expect(dropRule).toContain('align-items: flex-start;');
    expect(dropRule).toContain('text-align: left;');

    const toastRule = extractRule(styleCss, '#toast {\n  z-index:');
    expect(toastRule).toContain('bottom: calc(12px');
    expect(toastRule).toContain('right:');

    // Dialogue is docked to the bottom above the HUD, never floating mid-screen.
    const dialogueOverlay = extractRule(styleCss, '.gothic-dialogue-overlay {');
    expect(dialogueOverlay).toContain('align-items: flex-end;');
    expect(dialogueOverlay).toContain('var(--hud-h, 114px)');
    expect(styleCss).toContain('body:has(.gothic-dialogue-overlay:not([hidden])) #toast');
    expect(styleCss).toContain('body:has(.gothic-dialogue-overlay:not([hidden])) #drop-log');
    expect(styleCss).toContain('body:has(.gothic-dialogue-overlay:not([hidden])) #mission-dispatch');

    expect(styleCss).toContain('.hud-right {\n  display: none;\n}');
    expect(styleCss).toContain('body.hud-compact #toast {');
    const compactToast = extractRule(styleCss, 'body.hud-compact #toast {');
    expect(compactToast).toContain('right:');
    expect(compactToast).toContain('left: auto;');
    expect(compactToast).toContain('var(--hud-h, 60px)');
  });

  it('hides stuck Allocate 1 Stat Point tooltips when sheet closes or DOM re-renders', () => {
    expect(heroUiTs).toContain('hideTip?: () => void;');
    expect(heroUiTs).toMatch(/closeStats\(\):\s*void\s*\{[\s\S]*?this\.ctx\.hideTip\?\.\(\);/);
    expect(heroUiTs).toMatch(/closeInventory\(\):\s*void\s*\{[\s\S]*?this\.ctx\.hideTip\?\.\(\);/);
    expect(heroUiTs).toMatch(/renderStats\(force:\s*boolean\)[\s\S]*?this\.ctx\.hideTip\?\.\(\);/);
    expect(mainTs).toContain('hideTip,');
    expect(mainTs).toContain('activeTipTarget.closest("[hidden]") !== null');
  });

  it('keeps #zone-banner clear of .squad-bar / Regroup button', () => {
    const zbRule = extractRule(styleCss, '#zone-banner {');
    expect(zbRule).toContain('calc(100vw - 420px)');
    expect(styleCss).toMatch(
      /@media \(max-width: 900px\), \(max-height: 540px\)[\s\S]*?#zone-banner\s*\{\s*top:\s*calc\(var\(--hud-top\) \+ 122px/,
    );
    expect(mainTs).toContain('document.querySelector<HTMLElement>(".squad-bar")');
  });

  it('triggers boss and elite barks only by proximity', () => {
    expect(mainTs).toContain('const nearBoss = heroAlive && hp > 0 && bossDist <= 14;');
    expect(mainTs).toContain('if (!bossRuntimeTaunted && nearBoss)');
    expect(mainTs).toMatch(/near &&\s*sim\.cb\.hp\[i\] < sim\.cb\.hpMax\[i\] \* 0\.5 &&\s*!shownEliteHurt\.has\(i\)/);
  });

  it('omits the Foes counter from the top HUD #stats readout', () => {
    expect(hudControllerTs).not.toMatch(/Foes:\s*\$\{/);
    expect(mainTs).not.toMatch(/Foes:\s*\$\{/);
    expect(mainTs).not.toContain('${S.foes}');
    expect(hudControllerTs).toContain('statsEl.textContent = `Gold: ${sim.cb.gold[0] ?? 0}`;');
    expect(mainTs).toContain('statsEl.textContent = `Gold: ${sim.cb.gold[0] ?? 0}`;');
  });
});
