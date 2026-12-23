import { getItemFlavor } from './missioncontent';
import { getItemLore } from './codex';
import { dollSet, dollSwapEffect, wornDoll } from './doll';
import { canAllocateSkill, computePassiveBonuses, createSkillTreeState, getTotalAllocatedPoints, skillClassForHero } from './skills/engine';
import { SKILL_CLASS_META, SKILL_ICON_FRAME, LEGACY_TRACK_ICONS, skillIconSpanAt } from './skills/icons';
import { getSkillTreeForClass } from './skills/trees';
import type { SkillClass, SkillNodeDef, SkillTreeState } from './skills/types';
import { DEFS, Kind, M, MODN } from './sim/combat';
import { fcrBreakpointStatus, fhrBreakpointStatus, getIASAttackCooldown, iasNextBreakpoint } from './sim/mechanics';
import { DIFF_NAMES, INV_MAX, SKILL_NAMES, SKILL_MAX, WHY_TEXT, blocker, derive, heroKnowsSpell, startState, totals, type HeroState } from './sim/hero';
import { equipmentAction, equipmentPreview, skillProgress, type EquipmentSource as Sel } from './hero-presentation';
import { ATTR_NAMES, CLS_BOTH, CLS_MAGE, CLS_WARRIOR, Cls, Ik, ItemDef, PART_NAMES, SLOT_COUNT, SLOT_NAMES, Slot, getItemDef, kitCls } from './sim/items';
import { findSetByItemName, isSetItem, type SetBonus } from './sim/sets';
import type { Command, Sim } from './sim/sim';
import { SPELLS } from './sim/spelldata';
import { computeItemComparison, getCompatibleRunewordsForItem } from './town';
import { S } from './strings';
import { createRarityBadgeEl, itemIconEl } from './townicons';
import { CodexUi } from './codexui';
import { playPickupRustle, playEquipSfx } from './audio';
import { getBeltPotions } from './hud-controller';

/** Hero, pack and creation sheets. Plain DOM buttons only, so touch, mouse and keyboard (Tab, Enter, arrows) all work the same way. */

export interface HeroUiCtx {
  sim: () => Sim;
  queue: (c: Command) => void;
  toast: (m: string) => void;
  tipOn: (b: HTMLElement, text: string) => void;
  hideTip?: () => void;
  /** Put a quick-slot value (spell id, or 100 + item id) into slot n. */
  setSlot: (n: number, v: number) => void;
  openBook: () => void;
  /** Called after a sheet opens so the host can close other overlays. */
  onOpen: () => void;
}

type Tab = 'hero' | 'pack';
const PACK_PAGE = 24;

import { figure, slotWatermarkIcon } from './hero-figure';
import { PaperdollController, type Drag, type EquipmentIntent } from './paperdoll';

export { figure, slotWatermarkIcon, PaperdollController, type Drag, type EquipmentIntent };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(text: string, key: string, onclick: () => void, small = ''): HTMLButtonElement {
  const b = el('button');
  b.type = 'button';
  b.dataset.k = key;
  b.append(text);
  if (small) b.append(el('small', '', small));
  b.onclick = onclick;
  return b;
}

function meter(cls: string, v: number, max: number): HTMLElement {
  const m = el('div', `meter ${cls}`);
  const i = el('i');
  i.style.width = `${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%`;
  m.append(i);
  return m;
}

function line(label: string, value: string, tip = '', extra?: HTMLElement): HTMLElement {
  const l = el('div', 'line');
  l.append(el('span', 'grow', label), el('b', '', value));
  if (extra) l.append(extra);
  if (tip) l.setAttribute('aria-label', `${label}: ${value}. ${tip}`);
  return l;
}

/** Tab strip shared by the hero sheet and the spellbook. */
export function tabStrip(active: number, go: (n: number) => void): HTMLElement {
  const t = el('div', 'tabs');
  t.setAttribute('role', 'tablist');
  S.hero.tabs.forEach((name, n) => {
    const b = button(name, `tab${n}`, () => go(n));
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(n === active));
    b.tabIndex = n === active ? 0 : -1;
    b.onkeydown = (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      go((n + (e.key === 'ArrowRight' ? 1 : 2)) % 3);
    };
    t.append(b);
  });
  return t;
}

const SCHOOL_NAMES = ['fire', 'water', 'air', 'earth', 'astral'] as const;

function formatBonusStats(b: SetBonus): string {
  const parts: string[] = [];
  if (b.hp) parts.push(`+${b.hp} HP`);
  if (b.mana) parts.push(`+${b.mana} Mana`);
  if (b.def) parts.push(`+${b.def} Def`);
  if (b.abs) parts.push(`+${b.abs} Absorb`);
  if (b.acc) parts.push(`+${b.acc} Hit`);
  if (b.min || b.max) parts.push(`+${b.min ?? 0}-${b.max ?? 0} Damage`);
  if (b.pow) parts.push(`+${b.pow}% Spell Power`);
  if (b.attr) {
    b.attr.forEach((v, idx) => {
      if (v) parts.push(`+${v} ${ATTR_NAMES[idx]}`);
    });
  }
  if (b.res) {
    const res = b.res;
    if (res.every((v) => v === res[0]) && res[0] > 0) {
      parts.push(`+${res[0]}% All Res`);
    } else {
      res.forEach((v, idx) => {
        if (v) parts.push(`+${v}% ${SCHOOL_NAMES[idx]} Res`);
      });
    }
  }
  return parts.join(', ');
}

export type AffixTone = 'plain' | 'magic' | 'mana';

export interface AffixLine {
  /** The stat name, kept separate from the value so it can be styled on its own. */
  name: string;
  /** The tabular number/sign that opens the sentence, e.g. "+12". */
  value: string;
  /** Optional quiet qualifier, e.g. "Physical" or the covered body parts. */
  note?: string;
  tone?: AffixTone;
}

/** Turn an item's existing fields into the sentences the card prints. No data is added or inferred. */
export function itemAffixLines(d: ItemDef): AffixLine[] {
  const sgn = (v: number, s = ''): string => `${v >= 0 ? '+' : ''}${v}${s}`;
  const lines: AffixLine[] = [];
  if (d.max > 0) lines.push({ name: 'Blow Damage', value: `+${d.min}–${d.max}`, note: 'Physical' });
  if (d.acc) lines.push({ name: 'Attack Rating', value: sgn(d.acc) });
  if (d.cover && (d.def || d.abs)) {
    const parts = PART_NAMES.filter((_, k) => (d.cover >> k) & 1).join(', ');
    const note = parts ? `(${parts})` : undefined;
    if (d.def) lines.push({ name: 'Defence', value: sgn(d.def), note });
    if (d.abs) lines.push({ name: 'Absorb', value: sgn(d.abs), note });
  }
  d.res.forEach((v, n) => v && lines.push({ name: `Resist ${SCHOOL_NAMES[n]}`, value: sgn(v, '%'), tone: 'magic' }));
  d.attr.forEach((v, n) => v && lines.push({ name: ATTR_NAMES[n], value: sgn(v) }));
  if (d.hp) lines.push({ name: 'Life', value: sgn(d.hp) });
  if (d.mana) lines.push({ name: 'Mana', value: sgn(d.mana), tone: 'mana' });
  if (d.pow) lines.push({ name: 'Spell Power', value: sgn(d.pow, '%'), tone: 'magic' });
  if (d.heal) lines.push({ name: 'Life Restored', value: `${d.heal}` });
  if (d.restore) lines.push({ name: 'Mana Restored', value: `${d.restore}`, tone: 'mana' });
  if (d.grow) lines.push({ name: `${ATTR_NAMES[d.grow - 1]} (permanent)`, value: '+1' });
  if (d.spell >= 0 && SPELLS[d.spell]) lines.push({ name: 'Teaches', value: SPELLS[d.spell].name, tone: 'magic' });
  if (d.lifesteal) lines.push({ name: 'Life Steal', value: sgn(d.lifesteal, '%'), tone: 'mana' });
  if (d.manasteal) lines.push({ name: 'Mana Steal', value: sgn(d.manasteal, '%'), tone: 'mana' });
  if (d.crit) lines.push({ name: 'Critical Strike', value: sgn(d.crit, '%') });
  if (d.mf) lines.push({ name: 'Magic Find', value: sgn(d.mf, '%') });
  if (d.ias) lines.push({ name: 'Attack Speed', value: sgn(d.ias, '%') });
  if (d.fcr) lines.push({ name: 'Faster Cast', value: sgn(d.fcr, '%'), tone: 'magic' });
  if (d.fhr) lines.push({ name: 'Hit Recovery', value: sgn(d.fhr, '%') });
  if (d.crushingBlow) lines.push({ name: 'Crushing Blow', value: sgn(d.crushingBlow, '%') });
  if (d.deadlyStrike) lines.push({ name: 'Deadly Strike', value: sgn(d.deadlyStrike, '%') });
  if (d.openWounds) lines.push({ name: 'Open Wounds', value: sgn(d.openWounds, '%') });
  return lines;
}

/** The footer is an action, never an invented requirement: it names what a click does. */
export function itemActionLabel(d: ItemDef): string {
  if (d.kind === Ik.Gear) return 'Click to equip';
  if (d.kind === Ik.Potion) return 'Click to use';
  if (d.kind === Ik.Learn) return 'Click to study';
  if (d.kind === Ik.Gem) return 'Click to socket';
  if (d.kind === Ik.Identify) return 'Click to identify';
  if (d.kind === Ik.Portal) return 'Click to open';
  return 'Click to use';
}

export function formatItemTooltip(itemOrId: number | ItemDef, hero?: HeroState | null): string {
  const d = typeof itemOrId === 'number' ? getItemDef(itemOrId) : itemOrId;
  if (!d) return '';

  const p: string[] = [];
  const kind = d.kind === Ik.Gear ? SLOT_NAMES[d.slot] : d.kind === Ik.Potion ? 'Potion' : d.w > 1 ? 'Tome' : 'Scroll';
  p.push(`${d.name} (${kind}, level ${d.tier}, weight ${d.w})`);
  for (const a of itemAffixLines(d)) p.push(`${a.value} ${a.name}${a.note ? ` ${a.note}` : ''}`);
  if (d.needv > 0) p.push(`Needs ${ATTR_NAMES[d.need]} ${d.needv}`);

  // Class restriction
  if (d.kind === Ik.Gear) {
    if (d.cls === CLS_BOTH) {
      p.push('Warriors and mages');
    } else if (d.cls === CLS_WARRIOR) {
      if (hero && hero.cls === Cls.Mage) {
        p.push('⚠ Cannot equip: Warrior Only');
      } else {
        p.push('Warrior Only');
      }
    } else if (d.cls === CLS_MAGE) {
      if (hero && hero.cls === Cls.Warrior) {
        p.push('⚠ Cannot equip: Mage Only');
      } else {
        p.push('Mage Only');
      }
    }
  }

  const flText = getItemFlavor(d.name)?.flavor || getItemLore(typeof itemOrId === 'number' ? itemOrId : d.name);
  if (flText) {
    p.push(flText);
  }

  // Set Item info
  const setDef = findSetByItemName(d.name);
  if (setDef) {
    const equippedNames = hero
      ? hero.eq.filter((id) => id >= 0).map((id) => getItemDef(id)?.name).filter(Boolean)
      : [];
    const equippedCount = setDef.pieces.filter((piece) => equippedNames.includes(piece.name)).length;

    p.push('');
    p.push(`Set: ${setDef.name} (${equippedCount}/${setDef.pieces.length})`);
    for (const piece of setDef.pieces) {
      const isEquipped = equippedNames.includes(piece.name);
      p.push(`  ${isEquipped ? '[✓]' : '[ ]'} ${piece.name}`);
    }
    p.push('Set Bonuses:');
    for (const bonus of setDef.bonuses) {
      const active = equippedCount >= bonus.pieces;
      p.push(`  ${active ? '★' : '○'} (${bonus.pieces}) ${formatBonusStats(bonus)}`);
    }
  }

  // Equipped comparison
  if (d.kind === Ik.Gear && d.slot >= 0 && hero) {
    const eqId = hero.eq[d.slot];
    if (typeof itemOrId === 'number' && itemOrId === eqId) {
      p.push('');
      p.push('[CURRENTLY EQUIPPED]');
    } else if (eqId >= 0) {
      const eqDef = getItemDef(eqId);
      if (eqDef) {
        p.push('');
        p.push(`--- EQUIPPED: ${eqDef.name} ---`);
        p.push(`Level ${eqDef.tier}, Weight ${eqDef.w}`);
        if (eqDef.max > 0) p.push(`Damage: ${eqDef.min}-${eqDef.max}`);
        if (eqDef.acc) p.push(`Hit: +${eqDef.acc}`);
        if (eqDef.def || eqDef.abs) p.push(`Defence: +${eqDef.def}, Absorb: +${eqDef.abs}`);
        eqDef.res.forEach((v, n) => v && p.push(`Resist ${SCHOOL_NAMES[n]} +${v}%`));
        eqDef.attr.forEach((v, n) => v && p.push(`${ATTR_NAMES[n]} +${v}`));
        if (eqDef.hp) p.push(`Life: +${eqDef.hp}`);
        if (eqDef.mana) p.push(`Mana: +${eqDef.mana}`);
        if (eqDef.pow) p.push(`Spell Power: +${eqDef.pow}%`);

        p.push('--- COMPARISON vs EQUIPPED ---');
        const diffs: string[] = [];
        if (d.max > 0 || eqDef.max > 0) {
          const dMin = d.min - eqDef.min;
          const dMax = d.max - eqDef.max;
          diffs.push(`Damage: ${dMin >= 0 ? '+' + dMin : dMin} to ${dMax >= 0 ? '+' + dMax : dMax}`);
        }
        if (d.acc !== eqDef.acc) {
          const diff = d.acc - eqDef.acc;
          diffs.push(`Hit: ${diff >= 0 ? '+' + diff : diff}`);
        }
        if (d.def !== eqDef.def) {
          const diff = d.def - eqDef.def;
          diffs.push(`Defence: ${diff >= 0 ? '+' + diff : diff}`);
        }
        if (d.abs !== eqDef.abs) {
          const diff = d.abs - eqDef.abs;
          diffs.push(`Absorb: ${diff >= 0 ? '+' + diff : diff}`);
        }
        d.attr.forEach((v, n) => {
          const diff = v - eqDef.attr[n];
          if (diff !== 0) diffs.push(`${ATTR_NAMES[n]}: ${diff >= 0 ? '+' + diff : diff}`);
        });
        d.res.forEach((v, n) => {
          const diff = v - eqDef.res[n];
          if (diff !== 0) diffs.push(`Resist ${SCHOOL_NAMES[n]}: ${diff >= 0 ? '+' + diff : diff}%`);
        });
        if (d.hp !== eqDef.hp) {
          const diff = d.hp - eqDef.hp;
          diffs.push(`Life: ${diff >= 0 ? '+' + diff : diff}`);
        }
        if (d.mana !== eqDef.mana) {
          const diff = d.mana - eqDef.mana;
          diffs.push(`Mana: ${diff >= 0 ? '+' + diff : diff}`);
        }
        if (d.pow !== eqDef.pow) {
          const diff = d.pow - eqDef.pow;
          diffs.push(`Spell Power: ${diff >= 0 ? '+' + diff : diff}%`);
        }
        if (d.w !== eqDef.w) {
          const diff = d.w - eqDef.w;
          diffs.push(`Weight: ${diff > 0 ? '+' + diff + ' (Heavier)' : diff + ' (Lighter)'}`);
        }
        if (diffs.length > 0) p.push(...diffs);
        else p.push('Stats are identical');

        const smartComp = computeItemComparison(d, eqDef);
        if (smartComp.hasEquipped && smartComp.summary) {
          p.push(`Verdict: ${smartComp.summary}`);
        }
      }
    } else {
      p.push('');
      p.push(`--- [${SLOT_NAMES[d.slot]} Slot Empty] ---`);
    }
  }

  // Compatible Runewords preview for socketed base items
  const sockets = (d as ItemDef & { sockets?: number }).sockets ?? 0;
  if (d.kind === Ik.Gear && sockets >= 2) {
    const ownedRunes = hero
      ? (hero.inv.map((s) => getItemDef(s.item)?.name).filter(Boolean) as string[])
      : [];
    const rwMatches = getCompatibleRunewordsForItem(d, sockets, ownedRunes);
    if (rwMatches.length > 0) {
      p.push('');
      p.push(`--- RUNEWORDS (${sockets} Sockets) ---`);
      for (const rw of rwMatches.slice(0, 3)) {
        p.push(`  ${rw.name} [${rw.runes.join(' + ')}]${rw.canComplete ? ' (Ready!)' : ''}`);
      }
      if (rwMatches[0]?.warning) p.push(`  ${rwMatches[0].warning}`);
    }
  }

  return p.join('\n');
}

export function renderItemTooltipDom(itemOrId: number | ItemDef, hero?: HeroState | null): HTMLElement {
  const d = typeof itemOrId === 'number' ? getItemDef(itemOrId) : itemOrId;
  const root = document.createElement('div');
  root.className = 'item-tooltip-box relic-card';
  if (!d) return root;

  const isSet = isSetItem(d.name);
  const rarity = isSet ? 'set' : (d.rarity ?? (d.tier >= 5 ? 'unique' : d.tier >= 4 ? 'rare' : d.tier >= 2 ? 'magic' : 'normal'));
  root.dataset.rarity = rarity;

  // Sections are always appended in this fixed order, with one dotted rule between neighbours:
  // head -> affixes -> flavour -> set -> comparison -> footer.
  const sections: HTMLElement[] = [];
  const section = (cls: string): HTMLElement => {
    const s = document.createElement('div');
    s.className = `item-card-section ${cls}`;
    sections.push(s);
    return s;
  };

  // 1. Header: name in the rarity colour, type/slot underneath.
  const head = section('item-section-head');
  const title = document.createElement('div');
  title.className = `item-title rarity-${rarity}`;
  const titleBadge = createRarityBadgeEl(rarity);
  if (titleBadge) title.append(titleBadge, ' ', d.name);
  else title.textContent = d.name;
  head.append(title);

  const kind = d.kind === Ik.Gear ? SLOT_NAMES[d.slot] : d.kind === Ik.Potion ? 'Potion' : d.w > 1 ? 'Tome' : 'Scroll';
  const sub = document.createElement('div');
  sub.className = 'item-sub-meta';
  sub.textContent = `${kind} · Item Level ${d.tier} · Weight ${d.w}`;
  head.append(sub);

  // 2. Affixes as sentences: the tabular value leads, the stat name follows.
  const affixes = itemAffixLines(d);
  if (affixes.length > 0) {
    const sec = section('item-section-affixes');
    const list = document.createElement('div');
    list.className = 'item-affix-list';
    for (const a of affixes) {
      const row = document.createElement('div');
      row.className = `item-affix affix-${a.tone ?? 'plain'}`;
      const value = document.createElement('span');
      value.className = 'affix-value';
      value.textContent = a.value;
      const name = document.createElement('span');
      name.className = 'affix-name';
      name.textContent = a.name;
      row.append(value, name);
      if (a.note) {
        const note = document.createElement('span');
        note.className = 'affix-note';
        note.textContent = a.note;
        row.append(note);
      }
      list.append(row);
    }
    sec.append(list);
  }

  // 3. Flavour text, quiet and italic.
  const fl = getItemFlavor(d.name);
  const loreText = fl?.flavor || getItemLore(typeof itemOrId === 'number' ? itemOrId : d.name);
  if (loreText) {
    const sec = section('item-section-flavor');
    const f = document.createElement('div');
    f.className = 'item-flavor';
    f.textContent = loreText;
    sec.append(f);
  }

  // 4. Set Info Section
  const setDef = findSetByItemName(d.name);
  if (setDef) {
    const equippedNames = hero
      ? hero.eq.filter((id) => id >= 0).map((id) => getItemDef(id)?.name).filter(Boolean)
      : [];
    const equippedCount = setDef.pieces.filter((piece) => equippedNames.includes(piece.name)).length;

    const setSection = section('card-set-section');

    const setHeader = document.createElement('div');
    setHeader.className = 'set-name-header';
    setHeader.textContent = `Set: ${setDef.name} (${equippedCount}/${setDef.pieces.length})`;
    setSection.append(setHeader);

    const piecesList = document.createElement('ul');
    piecesList.className = 'set-pieces-list';
    for (const piece of setDef.pieces) {
      const isEquipped = equippedNames.includes(piece.name);
      const li = document.createElement('li');
      li.className = `set-piece ${isEquipped ? 'equipped' : 'unequipped'}`;
      li.textContent = `${isEquipped ? '✓ ' : '• '}${piece.name}`;
      piecesList.append(li);
    }
    setSection.append(piecesList);

    const bonusesDiv = document.createElement('div');
    bonusesDiv.className = 'set-bonuses';
    for (const bonus of setDef.bonuses) {
      const active = equippedCount >= bonus.pieces;
      const bDiv = document.createElement('div');
      bDiv.className = active ? 'set-bonus-active' : 'set-bonus-inactive';
      bDiv.textContent = `(${bonus.pieces} Pieces) ${formatBonusStats(bonus)}`;
      bonusesDiv.append(bDiv);
    }
    setSection.append(bonusesDiv);
  }

  // 5. Equipped Comparison Section (RB-03 owns the richer side-by-side card).
  if (d.kind === Ik.Gear && d.slot >= 0 && hero) {
    const eqId = hero.eq[d.slot];
    if (typeof itemOrId === 'number' && itemOrId === eqId) {
      const badge = section('item-equipped-badge');
      badge.textContent = '✔ CURRENTLY EQUIPPED';
    } else if (eqId >= 0) {
      const eqDef = getItemDef(eqId);
      if (eqDef) {
        const compSec = section('card-comparison-section');

        const header = document.createElement('div');
        header.className = 'comparison-header';
        const tag = document.createElement('span');
        tag.className = 'comparison-tag';
        tag.textContent = 'EQUIPPED IN SLOT';
        const eqName = document.createElement('span');
        eqName.className = 'comparison-eq-name';
        eqName.textContent = eqDef.name;
        header.append(tag, eqName);
        compSec.append(header);

        const summary = document.createElement('div');
        summary.className = 'comparison-summary';
        const summaryParts = [`Level ${eqDef.tier}`, `Weight ${eqDef.w}`];
        if (eqDef.max > 0) summaryParts.push(`Dmg ${eqDef.min}–${eqDef.max}`);
        if (eqDef.acc) summaryParts.push(`Hit +${eqDef.acc}`);
        if (eqDef.def) summaryParts.push(`Def +${eqDef.def}`);
        if (eqDef.abs) summaryParts.push(`Abs +${eqDef.abs}`);
        summary.textContent = summaryParts.join(' · ');
        compSec.append(summary);

        const deltas = document.createElement('div');
        deltas.className = 'comparison-deltas';

        const addDelta = (label: string, diff: number, unit = '', invert = false) => {
          if (diff === 0) return;
          const row = document.createElement('div');
          row.className = 'delta-row';
          const lbl = document.createElement('span');
          lbl.className = 'delta-label';
          lbl.textContent = label;
          const val = document.createElement('span');
          const isBetter = invert ? diff < 0 : diff > 0;
          val.className = `delta-val ${isBetter ? 'delta-pos' : 'delta-neg'}`;
          val.textContent = `${diff > 0 ? '+' : ''}${diff}${unit}`;
          row.append(lbl, val);
          deltas.append(row);
        };

        // Weapon Damage diff
        if (d.max > 0 || eqDef.max > 0) {
          const dMin = d.min - eqDef.min;
          const dMax = d.max - eqDef.max;
          if (dMin !== 0 || dMax !== 0) {
            const row = document.createElement('div');
            row.className = 'delta-row';
            const lbl = document.createElement('span');
            lbl.className = 'delta-label';
            lbl.textContent = 'Blow Damage:';
            const val = document.createElement('span');
            const avgDiff = (dMin + dMax) / 2;
            val.className = `delta-val ${avgDiff > 0 ? 'delta-pos' : avgDiff < 0 ? 'delta-neg' : 'delta-neutral'}`;
            val.textContent = `${dMin > 0 ? '+' : ''}${dMin} to ${dMax > 0 ? '+' : ''}${dMax}`;
            row.append(lbl, val);
            deltas.append(row);
          }
        }

        addDelta('Hit Rating:', d.acc - eqDef.acc);
        addDelta('Defence:', d.def - eqDef.def);
        addDelta('Absorption:', d.abs - eqDef.abs);
        d.attr.forEach((v, n) => addDelta(`${ATTR_NAMES[n]}:`, v - eqDef.attr[n]));
        addDelta('Life:', d.hp - eqDef.hp);
        addDelta('Mana:', d.mana - eqDef.mana);
        addDelta('Spell Power:', d.pow - eqDef.pow, '%');
        d.res.forEach((v, n) => addDelta(`Resist ${SCHOOL_NAMES[n]}:`, v - eqDef.res[n], '%'));
        if (d.w !== eqDef.w) {
          addDelta('Weight:', d.w - eqDef.w, d.w > eqDef.w ? ' (Heavier)' : ' (Lighter)', true);
        }

        if (!deltas.hasChildNodes()) {
          const neutral = document.createElement('div');
          neutral.className = 'delta-row';
          const lbl = document.createElement('span');
          lbl.className = 'delta-label delta-neutral';
          lbl.textContent = 'All attributes and stats are identical';
          neutral.append(lbl);
          deltas.append(neutral);
        }

        compSec.append(deltas);
      }
    } else {
      const emptyNotice = section('card-comparison-section empty-slot-notice');
      const emptyIcon = document.createElement('span');
      emptyIcon.className = 'empty-icon';
      emptyIcon.textContent = '✧';
      const emptyText = document.createElement('span');
      const emptyLead = document.createElement('b');
      emptyLead.textContent = 'Slot Empty:';
      emptyText.append(emptyLead, ' All bonuses gained on equip.');
      emptyNotice.append(emptyIcon, emptyText);
    }
  }

  // 6. Footer: requirements in grey, then the action a click performs.
  const footer = section('item-section-footer');
  if (d.needv > 0) {
    const currentAttr = hero ? totals(hero)[d.need] : 0;
    const met = !hero || currentAttr >= d.needv;
    const reqLine = document.createElement('div');
    reqLine.className = `item-req ${met ? 'req-met' : 'req-unmet'}`;
    reqLine.textContent = `${met ? '✓' : '✗'} Requires ${ATTR_NAMES[d.need]} ${d.needv}${!met ? ` (Current: ${currentAttr})` : ''}`;
    footer.append(reqLine);
  }

  if (d.kind === Ik.Gear) {
    const classReq = document.createElement('div');
    if (d.cls === CLS_WARRIOR) {
      const wrong = hero && hero.cls === Cls.Mage;
      classReq.className = `item-class-req ${wrong ? 'req-unmet' : 'req-class-ok'}`;
      classReq.textContent = wrong ? '⚠ Cannot equip: Warrior Only' : 'Warrior Only';
      footer.append(classReq);
    } else if (d.cls === CLS_MAGE) {
      const wrong = hero && hero.cls === Cls.Warrior;
      classReq.className = `item-class-req ${wrong ? 'req-unmet' : 'req-class-ok'}`;
      classReq.textContent = wrong ? '⚠ Cannot equip: Mage Only' : 'Mage Only';
      footer.append(classReq);
    } else {
      classReq.className = 'item-class-req req-class-all';
      classReq.textContent = 'Warriors & Mages';
      footer.append(classReq);
    }
  }

  const equipped =
    d.kind === Ik.Gear && typeof itemOrId === 'number' && hero ? hero.eq[d.slot] === itemOrId : false;
  const action = document.createElement('div');
  action.className = 'item-action';
  action.textContent = equipped ? 'Currently equipped' : itemActionLabel(d);
  footer.append(action);

  sections.forEach((sec, i) => {
    if (i > 0) {
      const sep = document.createElement('div');
      sep.className = 'item-card-sep';
      sep.setAttribute('role', 'separator');
      sep.setAttribute('aria-hidden', 'true');
      root.append(sep);
    }
    root.append(sec);
  });

  return root;
}
export class HeroUi {
  tab: Tab = 'pack';
  private sel: Sel | null = null;
  private sigInv = '';
  private sigStats = '';
  private dollSig: { hero: number; sig: string; eq: number[] } | null = null;
  private skillTreeOpen = false;
  private readonly sheet = document.getElementById('sheet')!;
  private readonly head = document.getElementById('sheet-head')!;
  private readonly body = document.getElementById('sheet-body')!;
  private readonly charSheet: HTMLElement;
  private readonly charHead: HTMLElement;
  private readonly charBody: HTMLElement;
  private readonly create = document.getElementById('create')!;

  private page = 0;
  private readonly paperdoll: PaperdollController;
  private pending: { sim: Sim; tick: number } | null = null;
  private readonly feedback = el('p', 'hero-equipment-feedback');
  private readonly codexUi: CodexUi;
  private readonly cardTooltip: HTMLElement = el('div', 'hero-floating-card-tooltip');
  private mobilePopover: HTMLElement | null = null;

  get drag(): Drag | null {
    return this.paperdoll.drag;
  }

  get suppressedPointer(): number | null {
    return this.paperdoll.suppressedPointer;
  }
  set suppressedPointer(v: number | null) {
    this.paperdoll.suppressedPointer = v;
  }

  constructor(private readonly ctx: HeroUiCtx) {
    this.codexUi = new CodexUi((el, tip) => this.ctx.tipOn(el, tip));
    this.cardTooltip.hidden = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.append(this.cardTooltip);
    }
    this.charSheet = (typeof document !== 'undefined' ? document.getElementById('char-sheet') : null) ?? el('div', 'sheet char-sheet');
    this.charHead = (typeof document !== 'undefined' ? document.getElementById('char-sheet-head') : null) ?? el('div', 'sheet-head');
    this.charBody = (typeof document !== 'undefined' ? document.getElementById('char-sheet-body') : null) ?? el('div');
    if (!this.charSheet.parentElement && typeof document !== 'undefined' && document.body) {
      this.charSheet.append(this.charHead, this.charBody);
      document.body.append(this.charSheet);
    }
    this.charSheet.hidden = true;
    this.charSheet.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      this.closeStats();
    });
    this.feedback.setAttribute('role', 'status');
    this.paperdoll = new PaperdollController({
      sheet: this.sheet,
      body: this.body,
      getSim: () => this.ctx.sim(),
      queue: (cmd) => this.ctx.queue(cmd),
      feedback: this.feedback,
      isPending: () => this.pending !== null,
      setPending: (p) => { this.pending = p; },
      render: (keepFocus) => this.render(keepFocus ?? false),
      hideCardTooltip: () => this.hideCardTooltip(),
    });
    this.sheet.dataset.testid = 'hero-sheet';
    this.sheet.addEventListener('pointerdown', (e) => this.paperdoll.press(e));
    this.sheet.addEventListener('click', (e) => {
      if (this.suppressedPointer !== null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.suppressedPointer = null;
      }
    }, true);
    this.sheet.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (this.mobilePopover) this.hideMobilePopover();
      else if (this.drag) this.cancelDrag(S.hero.dragCanceled);
      else this.closeInventory();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      this.cancelDrag();
      const pending = this.pending;
      // The host clears the queue only if its frame runs while hidden.
      requestAnimationFrame(() => {
        if (document.hidden && this.pending === pending) this.pending = null;
      });
    });
  }

  /** Phone / landscape-phone viewports show one full-width hero sheet at a time with Stats | Inventory tabs. */
  private compactSheetViewport(): boolean {
    return typeof window !== 'undefined' && (window.innerWidth <= 900 || window.innerHeight <= 520);
  }

  /**
   * Q149b: Stats | Inventory switcher shown only on small screens (CSS hides it on desktop, where both
   * halves are docked side by side). Keeps both halves reachable without overlapping full-width panels.
   */
  private ensureSheetTabs(host: HTMLElement, body: HTMLElement, active: 'stats' | 'inventory'): void {
    if (typeof host.querySelectorAll === 'function') {
      for (const old of host.querySelectorAll<HTMLElement>(':scope > .sheet-switch-tabs')) old.remove?.();
    }
    const bar = el('div', 'sheet-switch-tabs');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Character sheets');
    const mk = (key: string, label: string, isActive: boolean, onclick: () => void): HTMLButtonElement => {
      const b = el('button', `sheet-tab-btn${isActive ? ' is-active' : ''}`, label);
      b.type = 'button';
      b.dataset.k = key;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(isActive));
      b.onclick = onclick;
      return b;
    };
    bar.append(
      mk('sheet-tab-stats', 'Stats', active === 'stats', () => this.openStats()),
      mk('sheet-tab-inventory', 'Inventory', active === 'inventory', () => this.openInventory()),
    );
    if (typeof host.insertBefore === 'function' && body.parentElement === host) host.insertBefore(bar, body);
    else host.append?.(bar);
  }

  private intent(source: Sel): EquipmentIntent | null {
    return this.paperdoll.intent(source);
  }

  private preview(intent: EquipmentIntent) {
    return this.paperdoll.preview(intent);
  }

  private submit(intent: EquipmentIntent): void {
    this.hideMobilePopover();
    this.paperdoll.submit(intent);
  }

  private showCardTooltip(itemId: number, anchor: HTMLElement): void {
    if (!this.cardTooltip) return;
    const sim = this.ctx.sim();
    const hero = sim.hero;
    const d = getItemDef(itemId);
    const eqId = hero && d && d.kind === Ik.Gear ? hero.eq[d.slot] : -1;
    const hasCompare = eqId >= 0 && eqId !== itemId;
    const primary = renderItemTooltipDom(itemId, hero);
    if (hasCompare) {
      const eqCard = renderItemTooltipDom(eqId, hero);
      eqCard.classList.add('is-equipped-compare');
      const eqTitle = eqCard.querySelector<HTMLElement>('.item-title');
      if (eqTitle) eqTitle.textContent = `equipped · ${eqTitle.textContent ?? ''}`;
      this.cardTooltip.classList.add('compare');
      this.cardTooltip.replaceChildren(primary, eqCard);
    } else {
      this.cardTooltip.classList.remove('compare');
      this.cardTooltip.replaceChildren(primary);
    }
    this.cardTooltip.hidden = false;
    const rect = anchor.getBoundingClientRect();
    const tipRect = this.cardTooltip.getBoundingClientRect();
    let left = rect.right + 10;
    if (left + tipRect.width > window.innerWidth - 12) {
      left = Math.max(12, rect.left - tipRect.width - 10);
    }
    const top = Math.max(12, Math.min(window.innerHeight - tipRect.height - 12, rect.top));
    this.cardTooltip.style.left = `${left}px`;
    this.cardTooltip.style.top = `${top}px`;
  }

  private hideCardTooltip(): void {
    if (this.cardTooltip) this.cardTooltip.hidden = true;
  }

  hideMobilePopover(): void {
    if (this.mobilePopover) {
      this.mobilePopover.remove();
      this.mobilePopover = null;
    }
  }

  showMobilePopover(h: HeroState, sel: Sel): void {
    this.hideMobilePopover();
    const d = getItemDef(sel.item);
    if (!d) return;

    const overlay = el('div', 'hero-mobile-popover');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        this.hideMobilePopover();
      }
    };

    const dialog = el('div', 'hero-mobile-popover-content');
    const body = el('div', 'hero-mobile-popover-body');

    // Add item card / tooltip
    body.append(renderItemTooltipDom(sel.item, h));

    const intent = this.intent(sel);
    const preview = equipmentPreview(h, this.ctx.sim().cb.hp[h.id] > 0, sel);
    const why = preview?.why ?? (sel.from === 'inv' ? blocker(h, sel.item) : 0);
    if (why) {
      body.append(el('div', 'note', `⚠ ${WHY_TEXT[why]}`));
    }
    if (preview && preview.replacement >= 0) {
      body.append(el('p', 'note', `${S.hero.replaceEquipment} ${getItemDef(preview.replacement)?.name ?? ''}`));
    }

    const actions = el('div', 'hero-mobile-popover-actions');

    if (sel.from === 'eq') {
      const unequipBtn = button(`🛡 ${S.hero.unequip}`, 'act-popover-unequip', () => {
        this.hideMobilePopover();
        if (intent) {
          playPickupRustle();
          this.submit(intent);
        }
      });
      unequipBtn.className = 'btn-unequip-hero';
      actions.append(unequipBtn);
    } else {
      // In inventory
      if (preview) {
        const isMetal = d ? (d.tier >= 3 || /sword|blade|iron|steel|plate|mail|shield|helm/i.test(d.name)) : true;
        const equipBtn = button(`⚔ ${S.hero.equip}`, 'act-popover-equip', () => {
          this.hideMobilePopover();
          if (intent && !why) {
            playEquipSfx(isMetal);
            this.submit(intent);
          }
        });
        equipBtn.className = 'btn-equip-hero';
        equipBtn.disabled = !intent || why !== 0;
        actions.append(equipBtn);
      } else {
        const useBtn = button(`✨ ${d.kind === Ik.Learn ? S.hero.learn : S.hero.use}`, 'act-popover-use', () => {
          this.hideMobilePopover();
          this.act({ type: 'hero', op: 'use', item: sel.item });
        });
        useBtn.className = 'btn-use-hero';
        useBtn.disabled = why !== 0;
        actions.append(useBtn);
      }
      const dropBtn = button(`🗑 ${S.hero.drop}`, 'act-popover-drop', () => {
        this.hideMobilePopover();
        this.act({ type: 'hero', op: 'drop', item: sel.item });
      });
      dropBtn.className = 'btn-drop-hero';
      actions.append(dropBtn);
    }

    const closeBtn = button(S.hero.close, 'act-popover-close', () => {
      this.hideMobilePopover();
    });
    closeBtn.className = 'btn-close-hero';
    actions.append(closeBtn);

    dialog.append(body, actions);
    overlay.append(dialog);
    document.body.append(overlay);
    this.mobilePopover = overlay;
  }

  private cancelDrag(message = ''): void {
    this.paperdoll.cancelDrag(message);
  }

  get isStatsOpen(): boolean {
    return !this.charSheet.hidden;
  }

  get isInventoryOpen(): boolean {
    return !this.sheet.hidden;
  }

  get isOpen(): boolean {
    return !this.sheet.hidden || !this.charSheet.hidden;
  }

  get creating(): boolean {
    return !this.create.hidden;
  }

  openStats(): void {
    const h = this.ctx.sim().hero;
    if (h === null) {
      this.ctx.toast(S.hero.noHero);
      return;
    }
    if (this.compactSheetViewport() && this.isInventoryOpen) {
      this.closeInventory();
    }
    this.ctx.onOpen();
    this.charSheet.hidden = false;
    this.renderStats(true);
    this.charHead.querySelector<HTMLElement>('[data-k="close-char"]')?.focus();
  }

  private blurSheetFocus(el: HTMLElement): void {
    const active = typeof document !== 'undefined' ? (document.activeElement as (Element & { blur?: () => void }) | null) : null;
    if (active && typeof active.blur === 'function' && (typeof el.contains !== 'function' || el.contains(active))) {
      active.blur();
    }
  }

  closeStats(): void {
    this.blurSheetFocus(this.charSheet);
    this.hideCardTooltip();
    this.ctx.hideTip?.();
    this.charSheet.hidden = true;
  }

  toggleStats(): void {
    if (this.isStatsOpen) {
      this.closeStats();
    } else {
      if (this.compactSheetViewport() && this.isInventoryOpen) {
        this.closeInventory();
      }
      this.openStats();
    }
  }

  openInventory(): void {
    if (this.compactSheetViewport() && this.isStatsOpen) {
      this.closeStats();
    }
    const h = this.ctx.sim().hero;
    if (h === null) {
      this.ctx.toast(S.hero.noHero);
      return;
    }
    this.ctx.onOpen();
    this.tab = 'pack';
    this.sel = null;
    this.sheet.hidden = false;
    this.renderInventory(true);
    this.head.querySelector<HTMLElement>('[data-k="close-inv"]')?.focus();
  }

  closeInventory(): void {
    this.blurSheetFocus(this.sheet);
    this.hideMobilePopover();
    this.cancelDrag();
    this.hideCardTooltip();
    this.ctx.hideTip?.();
    this.sheet.hidden = true;
  }

  toggleInventory(): void {
    if (this.isInventoryOpen) {
      this.closeInventory();
    } else {
      if (this.compactSheetViewport() && this.isStatsOpen) {
        this.closeStats();
      }
      this.openInventory();
    }
  }

  open(tab: Tab = 'pack'): void {
    if (this.compactSheetViewport()) {
      if (tab === 'hero') {
        if (this.isInventoryOpen) this.closeInventory();
      } else {
        if (this.isStatsOpen) this.closeStats();
      }
    }
    if (tab === 'hero') this.openStats();
    else this.openInventory();
  }

  close(): void {
    this.closeStats();
    this.closeInventory();
  }

  closeAll(): void {
    this.close();
  }

  toggle(tab?: Tab): void {
    if (tab === 'hero') this.toggleStats();
    else if (tab === 'pack') this.toggleInventory();
    else if (this.isOpen) this.close();
    else this.openInventory();
  }

  /** Called a few times a second: redraws only when something shown has changed. */
  refresh(force = false): void {
    if (this.isStatsOpen) this.renderStats(force);
    if (this.isInventoryOpen) this.renderInventory(force);
  }

  private act(c: Command): void {
    this.hideMobilePopover();
    this.ctx.queue(c);
    window.setTimeout(() => this.refresh(), 160);
  }

  private renderStats(force: boolean): void {
    const sim = this.ctx.sim();
    const h = sim.hero;
    if (h === null) {
      this.closeStats();
      return;
    }
    const cb = sim.cb;
    const sig = JSON.stringify([h, cb.hp[h.id], cb.hpMax[h.id], cb.mana[h.id], cb.manaMax[h.id], h.statPoints, h.skillPoints, this.skillTreeOpen]);
    if (!force && sig === this.sigStats) return;
    this.sigStats = sig;
    this.ctx.hideTip?.();

    this.charHead.replaceChildren();
    const titleWrap = el('div', 'sheet-head-title-wrap');
    const title = el('h2', 'sheet-title', 'Character Stats');
    const info = el('span', 'hero-sub-meta', `${S.hero.classNames[h.cls]}, ${S.hero.sexes[h.female ? 1 : 0].toLowerCase()} · ${DIFF_NAMES[h.diff]}`);
    titleWrap.append(title, info);
    const actionsWrap = el('div', 'sheet-head-actions');
    const codex = button('🏆 Codex', 'codex', () => this.codexUi.toggle());
    const close = button(S.hero.close, 'close-char', () => this.closeStats());
    actionsWrap.append(codex, close);
    this.charHead.append(titleWrap, actionsWrap);
    this.ensureSheetTabs(this.charSheet, this.charBody, 'stats');

    this.charBody.replaceChildren();
    this.charBody.append(this.renderHero(h, sim));
  }

  private renderInventory(force: boolean): void {
    const sim = this.ctx.sim();
    const h = sim.hero;
    if (this.pending && (this.pending.sim !== sim || sim.tick > this.pending.tick)) this.pending = null;
    if (h === null) {
      this.closeInventory();
      return;
    }
    const cb = sim.cb;
    let canceled = false;
    if (this.drag && (this.drag.intent.sim !== sim || this.drag.intent.hero !== h || cb.hp[h.id] <= 0)) {
      canceled = this.drag.ghost !== null;
      this.cancelDrag(S.hero.dragCanceled);
    }
    if (this.sel && (this.sel.from === 'inv' ? h.inv[this.sel.slot]?.item !== this.sel.item : h.eq[this.sel.slot] !== this.sel.item)) this.sel = null;
    this.page = Math.min(this.page, Math.max(0, Math.ceil(h.inv.length / PACK_PAGE) - 1));
    const sig = JSON.stringify([h, cb.hp[h.id], cb.hpMax[h.id], cb.mana[h.id], cb.manaMax[h.id], this.sel, this.page, this.pending !== null]);
    if (!force && sig === this.sigInv) return;
    canceled ||= this.drag?.ghost != null;
    this.cancelDrag();
    this.sigInv = sig;
    this.ctx.hideTip?.();
    this.hideCardTooltip();
    const focus = (document.activeElement as HTMLElement | null)?.dataset?.k;

    this.head.replaceChildren();
    const title = el('h2', 'sheet-title', 'Inventory & Equipment');
    // T-047: the head is a flex row, so the shared `.sheet-title` rule squeezed the
    // heading to ~206px and cut it with an ellipsis ("Inventory & Equipm..."). The
    // inventory title keeps its intrinsic width and wraps instead of truncating.
    title.style.whiteSpace = 'normal';
    title.style.overflow = 'visible';
    title.style.textOverflow = 'clip';
    title.style.flex = '0 1 auto';
    title.style.minWidth = '0';
    const gold = this.ctx.sim().cb?.gold?.[0] ?? 0;
    const goldSpan = el('span', 'hero-gold-badge', `💰 ${gold} Gold`);
    const sp = el('span', 'spacer');
    const codex = button('🏆 Codex', 'codex', () => this.codexUi.toggle());
    const close = button(S.hero.close, 'close-inv', () => this.closeInventory());
    this.head.append(title, goldSpan, sp, codex, close);
    this.ensureSheetTabs(this.sheet, this.body, 'inventory');

    this.body.replaceChildren();
    this.feedback.textContent = this.pending ? S.hero.equipmentPending : canceled ? S.hero.dragCanceled : '';
    const workspace = el('div', 'hero-workspace');
    workspace.append(this.renderEquipment(h), this.renderBelt(h), this.renderPack(h), this.renderPortrait(h));
    this.body.append(workspace, this.feedback);
    if (this.sel) this.body.append(this.detail(h, this.sel));

    if (focus) {
      const next = this.sheet.querySelector<HTMLElement>(`[data-k="${focus}"]:not(:disabled)`);
      const source = this.sel && this.sheet.querySelector<HTMLElement>(`[data-k="${this.sel.from}${this.sel.slot}"]`);
      (next || source || this.head.querySelector<HTMLElement>('[data-k="close-inv"]'))?.focus({ preventScroll: true });
    }
  }

  private render(force: boolean): void {
    if (this.isStatsOpen) this.renderStats(force);
    this.renderInventory(force);
  }

  private weightLine(h: HeroState): HTMLElement {
    const d = derive(h);
    const m = meter(d.weight >= d.capacity ? 'wt over' : 'wt', d.weight, d.capacity);
    return line(S.hero.weight, `${d.weight} / ${d.capacity}`, '', m);
  }

  private renderHero(h: HeroState, sim: Sim, _open = true): HTMLElement {
    const cb = sim.cb;
    const i = h.id;
    const d = derive(h);
    const base = DEFS[Kind.Hero];
    const o = i * MODN;

    const b = el('div', 'hero-stats');

    // 1. Hero Identity Header & XP Progress Bar (Classic ARPG Style)
    const heroLevel = h.level ?? 1;
    const xpCur = h.xp ?? 0;
    const xpMax = h.xpNext ?? 100;
    const overallProgressPct = Math.min(100, Math.round((xpCur / Math.max(1, xpMax)) * 100));

    const levelWrap = el('div', 'hero-level-wrap');
    const levelTitle = el('div', 'hero-level-title');
    levelTitle.innerHTML = `<span class="hl-class">${S.hero.classNames[h.cls]}</span> · <span class="hl-title">${S.hero.sexes[h.female ? 1 : 0]}</span> · <span class="hl-badge">Level ${heroLevel}</span> <span class="hl-pct">${xpCur}/${xpMax} XP (${overallProgressPct}%)${h.statPoints ? ` · <b class="hl-stat-pts">+${h.statPoints} Stat Points</b>` : ''}</span>`;

    const goldProgressBar = el('div', 'hero-gold-progress-bar');
    const goldProgressFill = el('div', 'gold-progress-fill');
    goldProgressFill.style.width = `${overallProgressPct}%`;
    goldProgressBar.append(goldProgressFill);
    levelWrap.append(levelTitle, goldProgressBar);
    b.append(levelWrap);

    // 2. Vitality & Mana Gothic Resource Gauges
    const gaugesRow = el('div', 'hero-resource-gauges');

    const hpGauge = el('div', 'resource-gauge hp-gauge');
    const hpFill = el('div', 'resource-fill hp-fill');
    hpFill.style.width = `${Math.max(0, Math.min(100, (cb.hp[i] / Math.max(1, cb.hpMax[i])) * 100))}%`;
    const hpInfo = el('div', 'resource-info');
    hpInfo.innerHTML = `<span class="res-title">❤️ Life: <b>${cb.hp[i]} / ${cb.hpMax[i]}</b></span><span class="res-sub">+${1 + cb.mod[o + M.Regen]}/s regen</span>`;
    hpGauge.append(hpFill, hpInfo);

    const mpGauge = el('div', 'resource-gauge mp-gauge');
    const mpFill = el('div', 'resource-fill mp-fill');
    mpFill.style.width = `${Math.max(0, Math.min(100, (cb.mana[i] / Math.max(1, cb.manaMax[i])) * 100))}%`;
    const mpInfo = el('div', 'resource-info');
    mpInfo.innerHTML = `<span class="res-title">🔷 Mana: <b>${cb.mana[i]} / ${cb.manaMax[i]}</b></span><span class="res-sub">+${cb.mod[o + M.Pow]}% spell power</span>`;
    mpGauge.append(mpFill, mpInfo);

    gaugesRow.append(hpGauge, mpGauge);
    b.append(gaugesRow);

    // 3. Two Column Layout: Left = Primary Attributes; Right = Combat Stats
    const cols = el('div', 'hero-char-cols');

    // Left Column: 4 Primary Attributes
    const left = el('div', 'hero-char-left');
    const attrHdr = el('h3', 'section-hdr', S.hero.attributes);
    if (h.statPoints) {
      attrHdr.append(el('span', 'stat-pts-callout', ` (+${h.statPoints})`));
    }
    left.append(attrHdr);

    const attrList = el('div', 'hero-attr-list');
    const attrCrests = ['🛡', '🦅', '👁', '☀️'];
    const attrSubs = [
      'Increases blow damage & carry capacity',
      'Increases attack rating & defense',
      'Increases mana pool & spell effect',
      'Increases mana recovery & resistance',
    ];

    for (let k = 0; k < 4; k++) {
      const bonus = d.attr[k] - h.attr[k];
      const row = el('div', 'hero-attr-row');
      const attrTip = `${S.hero.attrTips[k]} (${attrSubs[k]})`;
      this.ctx.tipOn(row, attrTip);

      const crest = el('span', `attr-crest attr-c-${k}`, attrCrests[k]);
      const name = el('span', 'attr-name', S.hero.attrs[k]);
      const val = el('span', 'attr-val');
      val.innerHTML = bonus
        ? `<b class="attr-total">${d.attr[k]}</b> <small class="attr-bonus">(${h.attr[k]}${bonus > 0 ? '+' : ''}${bonus})</small>`
        : `<b class="attr-total">${d.attr[k]}</b>`;

      const elixir = h.inv.find((s) => getItemDef(s.item)?.grow === k + 1);
      const hasPoints = (h.statPoints ?? 0) > 0;
      const plusBtn = el('button', `attr-plus-btn ${hasPoints || elixir ? 'active' : 'locked'}`);
      plusBtn.type = 'button';
      plusBtn.textContent = '+';
      if (hasPoints) {
        const tip = `Allocate 1 Stat Point to ${ATTR_NAMES[k]} (${h.statPoints} points remaining)`;
        this.ctx.tipOn(plusBtn, tip);
        plusBtn.onclick = (e) => {
          e.stopPropagation();
          this.act({ type: 'hero', op: 'stat', attr: k });
        };
      } else if (elixir) {
        const tip = `Drink ${getItemDef(elixir.item)?.name ?? 'Elixir'} (+1 ${ATTR_NAMES[k]})`;
        this.ctx.tipOn(plusBtn, tip);
        plusBtn.onclick = (e) => {
          e.stopPropagation();
          this.act({ type: 'hero', op: 'use', item: elixir.item });
        };
      } else {
        plusBtn.disabled = true;
      }

      row.append(crest, name, val, plusBtn);
      attrList.append(row);
    }
    left.append(attrList);

    // Right Column: Combat Statistics
    const right = el('div', 'hero-char-right');
    right.append(el('h3', 'section-hdr', S.hero.stats));
    const combatList = el('div', 'combat-stats-list');

    // 1. Attack Rating
    const totalAcc = base.acc + cb.mod[o + M.Acc];
    const hitChance = Math.max(15, Math.min(95, 70 + (totalAcc - 4) * 3));
    const rowAcc = el('div', 'combat-stat-row');
    rowAcc.innerHTML = `<span class="cstat-icon">🎯</span><span class="cstat-label">${S.hit}</span><span class="cstat-val">${totalAcc} <small class="cstat-sub">(~${hitChance}% Hit)</small></span>`;
    this.ctx.tipOn(rowAcc, `Attack Rating against standard defense. Base: ${base.acc}, Mod: ${cb.mod[o + M.Acc]}`);

    // 2. Weapon Damage
    const minDmg = base.min + cb.mod[o + M.Min];
    const maxDmg = base.max + cb.mod[o + M.Max];
    const rowDmg = el('div', 'combat-stat-row');
    rowDmg.innerHTML = `<span class="cstat-icon">⚔</span><span class="cstat-label">${S.hero.blowDamage}</span><span class="cstat-val">${minDmg}–${maxDmg} <small class="cstat-sub">Physical</small></span>`;
    this.ctx.tipOn(rowDmg, `Blow damage range per physical strike`);

    // 3. Defense & Absorption
    const avgDef = Math.round(S.parts.reduce((sum, _, k) => sum + (base.def + cb.mod[o + M.Def] + base.pdef[k] + cb.mod[o + M.PDef + k]), 0) / 4);
    const avgAbs = Math.round(S.parts.reduce((sum, _, k) => sum + (cb.mod[o + M.Abs] + base.pabs[k] + cb.mod[o + M.PAbs + k]), 0) / 4);
    const rowArmor = el('div', 'combat-stat-row');
    const partDetails = S.parts.map((p, k) => `${p}: ${base.def + cb.mod[o + M.Def] + base.pdef[k] + cb.mod[o + M.PDef + k]} Def / ${cb.mod[o + M.Abs] + base.pabs[k] + cb.mod[o + M.PAbs + k]} Abs`).join(' · ');
    rowArmor.innerHTML = `<span class="cstat-icon">🛡</span><span class="cstat-label">Defense</span><span class="cstat-val">${avgDef} Def <span class="cstat-sep">/</span> ${avgAbs} Abs</span>`;
    this.ctx.tipOn(rowArmor, partDetails);

    // 4. Block Chance
    const hasShield = h.eq[Slot.Shield] >= 0;
    const blockChance = hasShield ? Math.min(75, 20 + h.skill[1] * 3 + (getItemDef(h.eq[Slot.Shield])?.def ?? 0) * 2) : 0;
    const rowBlock = el('div', 'combat-stat-row');
    rowBlock.innerHTML = `<span class="cstat-icon">🔰</span><span class="cstat-label">Chance to Block</span><span class="cstat-val">${blockChance}% <small class="cstat-sub">${hasShield ? 'Shield' : 'None'}</small></span>`;
    this.ctx.tipOn(rowBlock, hasShield ? `Shield Block chance scaling with Guard Skill and Shield Defense` : `Requires an equipped offhand shield`);

    // 5. Speed breakpoints (Q22): numbers come from the same mechanics helpers
    // combat resolves swings/casts/recovery with — no UI-side copies of the tables.
    const kit = kitCls(h.cls);
    const baseCd = base.cd;
    const iasNow = getIASAttackCooldown(baseCd, Math.max(0, d.ias));
    const iasNext = iasNextBreakpoint(baseCd, Math.max(0, d.ias));
    const rowIas = el('div', 'combat-stat-row');
    rowIas.innerHTML = `<span class="cstat-icon">⚡</span><span class="cstat-label">Attack Speed</span><span class="cstat-val">+${d.ias}% <small class="cstat-sub">${iasNow}t swing${iasNext ? ` · next +${iasNext.at}% (${iasNext.at - Math.max(0, d.ias)} more) → ${iasNext.cdNext}t` : ' · maxed'}</small></span>`;
    this.ctx.tipOn(rowIas, `Increased Attack Speed: every swing resolves in ${iasNow} ticks (base ${baseCd}t).${iasNext ? ` Reach +${iasNext.at}% IAS for ${iasNext.cdNext}t swings.` : ' No further IAS breakpoint improves the swing speed.'}`);

    const fcr = fcrBreakpointStatus(kit, Math.max(0, d.fcr));
    const rowFcr = el('div', 'combat-stat-row');
    rowFcr.innerHTML = `<span class="cstat-icon">🔮</span><span class="cstat-label">Faster Cast</span><span class="cstat-val">+${fcr.current}% <small class="cstat-sub">${fcr.now}f cast${fcr.nextAt !== null ? ` · next +${fcr.nextAt}% (${fcr.missing} more) → ${fcr.nextFrames}f` : ' · maxed'}</small></span>`;
    this.ctx.tipOn(rowFcr, `Faster Cast Rate breakpoint: casts take ${fcr.now} frames.${fcr.nextAt !== null ? ` +${fcr.missing}% more brings ${fcr.nextFrames}f casts.` : ' Top of the cast table reached.'}`);

    const fhr = fhrBreakpointStatus(kit, Math.max(0, d.fhr));
    const rowFhr = el('div', 'combat-stat-row');
    rowFhr.innerHTML = `<span class="cstat-icon">🛡</span><span class="cstat-label">Hit Recovery</span><span class="cstat-val">+${fhr.current}% <small class="cstat-sub">${fhr.now}f recover${fhr.nextAt !== null ? ` · next +${fhr.nextAt}% (${fhr.missing} more) → ${fhr.nextFrames}f` : ' · maxed'}</small></span>`;
    this.ctx.tipOn(rowFhr, `Faster Hit Recovery breakpoint: flinch recovery takes ${fhr.now} frames.${fhr.nextAt !== null ? ` +${fhr.missing}% more brings ${fhr.nextFrames}f recovery.` : ' Top of the recovery table reached.'}`);

    combatList.append(rowAcc, rowDmg, rowArmor, rowBlock, rowIas, rowFcr, rowFhr);
    right.append(combatList);

    // 4. Right Column (below Combat): Elemental Resistances
    const resSec = el('div', 'hero-res-section');
    resSec.append(el('h3', 'section-hdr', 'Elemental Resistances (Max 90%)'));
    const resGrid = el('div', 'elemental-res-grid');
    const resMeta = [
      { name: 'Fire', color: 'ruby', icon: '🔥', cap: 90 },
      { name: 'Cold', color: 'frost', icon: '❄', cap: 90 },
      { name: 'Lightning', color: 'amber', icon: '⚡', cap: 90 },
      { name: 'Poison', color: 'emerald', icon: '🍃', cap: 90 },
      { name: 'Astral', color: 'amethyst', icon: '🔮', cap: 90 },
    ];

    for (let k = 0; k < 5; k++) {
      const val = Math.min(resMeta[k].cap, base.res[k] + cb.mod[o + M.Res + k]);
      const badge = el('div', `res-shield-badge res-badge-${resMeta[k].color}`);
      badge.innerHTML = `<span class="badge-icon">${resMeta[k].icon}</span><span class="badge-name">${resMeta[k].name}</span><b class="badge-val">${val}%</b>`;
      this.ctx.tipOn(
        badge,
        `${resMeta[k].name} Resistance: ${val}% / ${resMeta[k].cap}% (reduces incoming ${resMeta[k].name.toLowerCase()} spell and elemental damage)`,
      );
      resGrid.append(badge);
    }
    resSec.append(resGrid);
    right.append(resSec);

    // 5. Left Column (below Attributes): class-only legacy skill tracks with atlas icons
    // (Q149: no foreign tracks for the class, no placeholder glyphs).
    const treeCls: SkillClass = skillClassForHero(h.cls);
    const classMeta = SKILL_CLASS_META[treeCls];
    const skillsStrip = el('div', 'hero-skills-strip');
    skillsStrip.dataset.skillClass = treeCls;
    for (const k of classMeta.legacyTracks) {
      const { level, used, needed, remaining } = skillProgress(h, k);
      const chip = el('div', 'skill-strip-chip');
      chip.dataset.skill = String(k);
      const iconFrame = LEGACY_TRACK_ICONS[treeCls][k] ?? '';
      chip.innerHTML = `${skillIconSpanAt(iconFrame, 20, 'q149-chip-ico')} <span class="skill-chip-name">${SKILL_NAMES[k]}:</span> <b class="skill-chip-rank">Rank ${level}</b>`;
      const tip = needed === null
        ? `${SKILL_NAMES[k]}: Mastered (Maximum Rank ${SKILL_MAX})`
        : `${SKILL_NAMES[k]}: Rank ${level} (${used}/${needed} uses, ${remaining} to Rank ${level + 1})`;
      this.ctx.tipOn(chip, tip);
      skillsStrip.append(chip);
    }
    const hExt = h as HeroState & { classSkills?: Record<string, number> };
    const savedRanks = hExt.classSkills ?? {};
    const baseTreeState: SkillTreeState = createSkillTreeState(treeCls, h.level ?? 1, savedRanks);
    const treeState: SkillTreeState = h.skillPoints !== undefined
      ? { ...baseTreeState, availablePoints: h.skillPoints }
      : baseTreeState;
    const treeNodes = getSkillTreeForClass(treeCls);
    const treePassives = computePassiveBonuses(treeState);
    const treeSpent = getTotalAllocatedPoints(treeState);
    skillsStrip.dataset.skillTree = `${treeCls}:${treeNodes.length}:${treeSpent}/${treeState.availablePoints}:m${treePassives.meleeDmgPct}:f${treePassives.firePowPct}`;

    const treeToggle = el('button', `skill-tree-toggle-btn${treeState.availablePoints > 0 ? ' has-pts' : ''}`);
    treeToggle.type = 'button';
    treeToggle.dataset.k = 'skill-tree-toggle';
    treeToggle.style.cssText = 'min-height:44px; min-width:auto; padding:4px 10px; font-size:11px; border:1px solid #8c6230; border-radius:4px; background:#2b1e12; color:#ffd77a; cursor:pointer;';
    treeToggle.textContent = treeState.availablePoints > 0
      ? `🌳 Skill Tree (+${treeState.availablePoints})`
      : `🌳 Skill Tree (${treeSpent})`;
    treeToggle.onclick = () => {
      this.skillTreeOpen = !this.skillTreeOpen;
      this.renderStats(true);
      if (this.skillTreeOpen) {
        this.charBody
          .querySelector<HTMLElement>('[data-k="class-skill-tree"]')
          ?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      }
    };
    skillsStrip.append(treeToggle);
    left.append(skillsStrip);

    // 6. Interactive Class Skill Tree Drawer (single outer #char-sheet-body scroll, no nested scrollbar)
    const treeDrawer = el('div', 'class-skill-tree-drawer');
    treeDrawer.dataset.k = 'class-skill-tree';
    treeDrawer.hidden = !this.skillTreeOpen;
    treeDrawer.style.cssText = 'margin-top:6px; padding:6px; background:rgba(18,12,8,0.95); border:1px solid #6b4c28; border-radius:4px; overflow:visible; max-height:none;';

    const treeHdr = el('div', 'skill-tree-hdr');
    treeHdr.style.cssText = 'display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; font-size:11px; color:#ffd77a;';
    const passiveSummary: string[] = [];
    if (treePassives.meleeDmgPct) passiveSummary.push(`+${treePassives.meleeDmgPct}% Melee`);
    if (treePassives.def) passiveSummary.push(`+${treePassives.def} Def`);
    if (treePassives.abs) passiveSummary.push(`+${treePassives.abs} Abs`);
    if (treePassives.maxHp) passiveSummary.push(`+${treePassives.maxHp} HP`);
    if (treePassives.critPct) passiveSummary.push(`+${treePassives.critPct}% Crit`);
    if (treePassives.acc) passiveSummary.push(`+${treePassives.acc} Acc`);
    if (treePassives.firePowPct) passiveSummary.push(`+${treePassives.firePowPct}% Fire`);
    if (treePassives.waterPowPct) passiveSummary.push(`+${treePassives.waterPowPct}% Cold`);
    if (treePassives.maxMana) passiveSummary.push(`+${treePassives.maxMana} Mana`);
    const treeTitle = classMeta.label;
    treeHdr.innerHTML = `<strong>${treeTitle} Skill Tree</strong><span>Points: <b>${treeState.availablePoints}</b>${passiveSummary.length ? ` · <small>${passiveSummary.join(', ')}</small>` : ''}</span>`;
    treeDrawer.append(treeHdr);

    const branchesWrap = el('div', 'skill-tree-branches');
    branchesWrap.style.cssText = 'display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px;';
    const branchOrder: string[] = [];
    const byBranch = new Map<string, SkillNodeDef[]>();
    for (const node of treeNodes) {
      if (!byBranch.has(node.branch)) {
        branchOrder.push(node.branch);
        byBranch.set(node.branch, []);
      }
      byBranch.get(node.branch)!.push(node);
    }

    for (const branchName of branchOrder) {
      const col = el('div', 'skill-tree-branch');
      col.style.cssText = 'display:flex; flex-direction:column; gap:3px; background:rgba(0,0,0,0.3); padding:4px; border:1px solid #3c2a19; border-radius:3px;';
      const bh = el('div', 'skill-branch-title', branchName);
      bh.style.cssText = 'font-size:10px; font-weight:700; color:#d4a759; text-align:center; border-bottom:1px solid #3c2a19; padding-bottom:2px;';
      col.append(bh);

      for (const node of byBranch.get(branchName)!) {
        const curRank = treeState.ranks[node.id] ?? 0;
        const check = canAllocateSkill(treeState, node.id);
        const nb = el('button', `skill-node-btn${check.ok ? ' is-ready' : ''}${curRank > 0 ? ' is-learned' : ''}`);
        nb.type = 'button';
        nb.dataset.skillNode = node.id;
        nb.disabled = !check.ok;
        nb.style.cssText = `min-height:26px; min-width:auto; width:100%; display:flex; justify-content:space-between; align-items:center; gap:4px; padding:2px 5px; font-size:10px; text-align:left; border-radius:3px; border:1px solid ${check.ok ? '#c89b3c' : curRank > 0 ? '#6e5633' : '#3a2b1c'}; background:${curRank > 0 ? '#2b2013' : '#19120b'}; color:${curRank > 0 ? '#ffe5a3' : '#bfa888'}; cursor:${check.ok ? 'pointer' : 'default'};`;
        nb.innerHTML = `${skillIconSpanAt(SKILL_ICON_FRAME[node.id] ?? '', 20, 'q149-tree-ico')}<span style="flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${node.name}</span><b>${curRank}/${node.maxRank}</b>`;
        // Balance A: active nodes without a cast path are honestly synergy-only
        // (never promise a cast nobody can trigger); their points can be refunded.
        const castNote = node.type === 'active'
          ? node.synergyOnly
            ? ' [Synergy-only: not castable, boosts linked castable skills; refund in Skills]'
            : node.legacyId ? ' [Castable]' : ''
          : '';
        this.ctx.tipOn(nb, `${node.name} (${node.type}, Rank ${curRank}/${node.maxRank}): ${node.desc}${castNote}${check.ok ? '' : ` [${check.reason}]`}`);
        nb.onclick = (e) => {
          e.stopPropagation();
          if (!canAllocateSkill(treeState, node.id).ok) return;
          this.act({ type: 'hero', op: 'class_skill', skillId: node.id });
          this.ctx.toast(`${node.name} Rank ${curRank + 1}/${node.maxRank}`);
        };
        col.append(nb);
      }
      branchesWrap.append(col);
    }

    treeDrawer.append(branchesWrap);
    left.append(treeDrawer);

    // Two balanced columns: left = Attributes + Skills, right = Combat + Resistances.
    cols.append(left, right);
    b.append(cols);

    return b;
  }

  private cell(face: HTMLButtonElement, source: Sel): HTMLElement {
    const cell = el('div', 'hero-gear-cell');
    cell.append(face);
    if (!equipmentAction(source)) return cell;
    const key = `${source.from}/${source.slot}/${source.item}`;
    face.dataset.source = key;
    cell.dataset.source = key;
    face.style.touchAction = 'none';
    return cell;
  }

  private renderEquipment(h: HeroState): HTMLElement {
    const panel = el('section', 'hero-gear-panel hero-loadout-panel');
    panel.append(el('h3', '', S.hero.equipment));
    const slots = el('div', 'hero-gear-board hero-gear-slots');
    for (let s = 0; s < SLOT_COUNT; s++) {
      const id = h.eq[s];
      const d = id >= 0 ? getItemDef(id) : null;
      const bt = el('button');
      bt.type = 'button';
      bt.dataset.k = `eq${s}`;
      if (id >= 0 && d) {
        bt.className = 'slot-btn slot-equipped';
        bt.setAttribute('aria-label', `${SLOT_NAMES[s]}: ${d.name}`);
        bt.append(itemIconEl(id));
        const isSet = isSetItem(d.name);
        const rarity = isSet ? 'set' : (d.rarity ?? (d.tier >= 5 ? 'unique' : d.tier >= 4 ? 'rare' : d.tier >= 2 ? 'magic' : 'normal'));
        bt.dataset.rarity = rarity;
        const cbBadge = createRarityBadgeEl(rarity);
        if (cbBadge) bt.append(cbBadge);
        if (isSet) bt.classList.add('rarity-set');
        bt.addEventListener('pointerenter', (e) => {
          if ((e as PointerEvent).pointerType !== 'touch') this.showCardTooltip(id, bt);
        });
        bt.addEventListener('pointerleave', () => this.hideCardTooltip());
      } else {
        bt.className = 'slot-btn slot-empty';
        bt.append(slotWatermarkIcon(s));
        bt.title = `${SLOT_NAMES[s]} (${S.hero.empty})`;
        bt.addEventListener('pointerenter', (e) => {
          if ((e as PointerEvent).pointerType !== 'touch') {
            this.ctx.tipOn(bt, `${SLOT_NAMES[s]} (${S.hero.empty})`);
          }
        });
      }
      bt.onclick = () => {
        if (this.sel && this.sel.from === 'inv') {
          // Click-to-place: user selected an inventory item, now clicks an equipment slot
          const intent = this.intent(this.sel);
          if (intent) {
            const preview = this.preview(intent);
            if (preview && preview.target === `eq${s}` && !preview.why) {
              const def = getItemDef(this.sel.item);
              const isMetal = def ? (def.tier >= 3 || /sword|blade|iron|steel|plate|mail|shield|helm/i.test(def.name)) : true;
              playEquipSfx(isMetal);
              this.sel = null;
              this.submit(intent);
              return;
            }
          }
        }
        if (id < 0) return;
        this.hideCardTooltip();
        this.sel = this.sel?.from === 'eq' && this.sel.slot === s ? null : { from: 'eq', item: id, slot: s };
        if (this.sel) playPickupRustle();
        this.render(true);
        if (this.sel && typeof window !== 'undefined' && (window.innerWidth <= 650 || ('ontouchstart' in window))) {
          this.showMobilePopover(h, this.sel);
        }
      };
      bt.oncontextmenu = (e) => {
        if (id < 0) return;
        e.preventDefault();
        e.stopPropagation();
        const intent = this.intent({ from: 'eq', item: id, slot: s });
        if (intent) {
          playPickupRustle();
          this.submit(intent);
        }
      };
      bt.ondblclick = (e) => {
        if (id < 0) return;
        e.preventDefault();
        e.stopPropagation();
        const intent = this.intent({ from: 'eq', item: id, slot: s });
        if (intent) {
          playPickupRustle();
          this.submit(intent);
        }
      };
      bt.classList.toggle('sel', this.sel?.from === 'eq' && this.sel.slot === s);
      const cell = id < 0 ? el('div', 'hero-gear-cell') : this.cell(bt, { from: 'eq', item: id, slot: s });
      if (id < 0) cell.append(bt);
      cell.dataset.equipmentTarget = `eq${s}`;
      cell.dataset.slot = String(s);
      slots.append(cell);
    }

    panel.append(slots);
    return panel;
  }

  /** The four HUD belt potion categories (red/blue/purple/yellow) as a click-to-drink row in the sheet. */
  private renderBelt(h: HeroState): HTMLElement {
    const panel = el('section', 'hero-gear-panel hero-belt-panel');
    panel.append(el('h3', '', 'Potions'));
    const row = el('div', 'hero-potion-row');
    const belt = getBeltPotions(h);
    const entries = [
      { cls: 'icon-heal', label: 'Healing Potion', data: belt.heal },
      { cls: 'icon-mana', label: 'Mana Potion', data: belt.mana },
      { cls: 'icon-rejuv', label: 'Rejuvenation Potion', data: belt.greater },
      { cls: 'icon-buff', label: 'Elixir / Buff Potion', data: belt.buff },
    ];
    entries.forEach((entry, idx) => {
      const count = entry.data.count;
      const itemDef = entry.data.id >= 0 ? getItemDef(entry.data.id) : null;
      const name = itemDef?.name ?? entry.label;
      const bt = el('button', `hero-potion-slot${count > 0 ? '' : ' empty'}`);
      bt.type = 'button';
      bt.dataset.k = `potion${idx + 1}`;
      bt.dataset.potionKind = entry.cls.replace('icon-', '');
      bt.setAttribute('aria-label', `${name} x${count} (belt ${idx + 1})`);
      bt.append(el('span', 'hero-potion-key', String(idx + 1)));
      bt.append(el('span', `belt-icon ${entry.cls}`));
      bt.append(el('span', 'hero-potion-count', String(count)));
      const tip = count > 0
        ? `${name} x${count} - click to drink (belt slot ${idx + 1})`
        : `${entry.label} - none carried`;
      this.ctx.tipOn(bt, tip);
      const use = (): void => {
        if (entry.data.id >= 0 && count > 0) this.act({ type: 'hero', op: 'use', item: entry.data.id });
        else this.ctx.toast(`No ${entry.label} available.`);
      };
      bt.onclick = (e) => {
        e.stopPropagation();
        use();
      };
      bt.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        use();
      };
      row.append(bt);
    });
    panel.append(row);
    return panel;
  }

  /** Large, aspect-preserving paperdoll column beside the loadout/potions/pack column. */
  private renderPortrait(h: HeroState): HTMLElement {
    const panel = el('section', 'hero-portrait-panel');
    const set = dollSet(h.cls, h.female);
    if (set) {
      const art = el('div', 'hero-figure hero-doll');
      art.dataset.equipmentTarget = 'doll';
      art.append(wornDoll(set, (slot) => (h.eq[slot] >= 0 ? (getItemDef(h.eq[slot]) ?? undefined) : undefined), import.meta.env.BASE_URL));
      // Q151: live equip effect — when the worn item ids changed since the previous paint, the
      // newly built layers pop/flash in (and only those). First paint or a hero switch stays calm.
      const eqNow = h.eq.slice();
      const sigNow = eqNow.join(',');
      const prevDoll = this.dollSig;
      this.dollSig = { hero: h.id, sig: sigNow, eq: eqNow };
      if (prevDoll && prevDoll.hero === h.id && prevDoll.sig !== sigNow) dollSwapEffect(art, prevDoll.eq, eqNow);
      for (const o of art.querySelectorAll<HTMLElement>('[data-layer]')) {
        const eqSlot = Number(o.dataset.layer);
        const eqItem = h.eq[eqSlot];
        o.dataset.item = String(eqItem);
        if (eqItem >= 0) {
          o.dataset.source = `eq/${eqSlot}/${eqItem}`;
          o.style.cursor = 'grab';
          o.addEventListener('pointerenter', (e) => {
            if ((e as PointerEvent).pointerType !== 'touch') this.showCardTooltip(eqItem, o);
          });
          o.addEventListener('pointerleave', () => this.hideCardTooltip());
          o.oncontextmenu = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const intent = this.intent({ from: 'eq', item: eqItem, slot: eqSlot });
            if (intent) {
              playPickupRustle();
              this.submit(intent);
            }
          };
        }
      }
      art.onclick = () => {
        if (this.sel && this.sel.from === 'inv') {
          const intent = this.intent(this.sel);
          const preview = intent ? this.preview(intent) : null;
          if (intent && preview && preview.target.startsWith('eq') && !preview.why) {
            const def = getItemDef(this.sel.item);
            const isMetal = def ? (def.tier >= 3 || /sword|blade|iron|steel|plate|mail|shield|helm/i.test(def.name)) : true;
            playEquipSfx(isMetal);
            this.sel = null;
            this.submit(intent);
          }
        }
      };
      panel.append(art);
    } else {
      panel.append(figure(h));
    }
    return panel;
  }

  private renderPack(h: HeroState): HTMLElement {
    const panel = el('section', 'hero-gear-panel hero-pack-panel');
    panel.dataset.equipmentTarget = 'pack';
    panel.append(el('h3', '', `${S.hero.pack} (${h.inv.length}/${INV_MAX})`), this.weightLine(h));

    const grid = el('div', 'items hero-pack-grid');
    grid.dataset.equipmentTarget = 'pack';

    for (let n = 0; n < INV_MAX; n++) {
      const st = h.inv[n];
      if (!st) {
        const empty = el('div', 'hero-pack-empty hero-pack-slot');
        empty.dataset.equipmentTarget = 'pack';
        empty.dataset.k = `inv${n}`;
        empty.onclick = () => {
          if (this.sel && this.sel.from === 'eq') {
            const intent = this.intent(this.sel);
            if (intent) {
              playPickupRustle();
              this.sel = null;
              this.submit(intent);
            }
          }
        };
        grid.append(empty);
        continue;
      }
      const d = getItemDef(st.item);
      if (!d) continue;

      const bt = el('button', 'slot-btn slot-equipped hero-pack-slot');
      bt.type = 'button';
      bt.dataset.k = `inv${n}`;
      bt.setAttribute('aria-label', d.name);
      bt.append(itemIconEl(st.item));
      if (st.n > 1) {
        const countBadge = el('span', 'slot-stack-count', String(st.n));
        bt.append(countBadge);
      }
      bt.onclick = () => {
        this.hideCardTooltip();
        this.sel = this.sel?.from === 'inv' && this.sel.slot === n ? null : { from: 'inv', item: st.item, slot: n };
        if (this.sel) playPickupRustle();
        this.render(true);
        if (this.sel && typeof window !== 'undefined' && (window.innerWidth <= 650 || ('ontouchstart' in window))) {
          this.showMobilePopover(h, this.sel);
        }
      };
      bt.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const intent = this.intent({ from: 'inv', item: st.item, slot: n });
        if (intent) {
          const preview = this.preview(intent);
          if (preview && !preview.why) {
            const def = getItemDef(st.item);
            const isMetal = def ? (def.tier >= 3 || /sword|blade|iron|steel|plate|mail|shield|helm/i.test(def.name)) : true;
            playEquipSfx(isMetal);
            this.submit(intent);
          }
        }
      };
      bt.ondblclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const intent = this.intent({ from: 'inv', item: st.item, slot: n });
        if (intent) {
          const preview = this.preview(intent);
          if (preview && !preview.why) {
            const def = getItemDef(st.item);
            const isMetal = def ? (def.tier >= 3 || /sword|blade|iron|steel|plate|mail|shield|helm/i.test(def.name)) : true;
            playEquipSfx(isMetal);
            this.submit(intent);
          }
        }
      };
      bt.classList.toggle('sel', this.sel?.from === 'inv' && this.sel.slot === n);
      bt.classList.toggle('no', blocker(h, st.item) !== 0);
      const isSet = isSetItem(d.name);
      const rarity = isSet ? 'set' : (d.rarity ?? (d.tier >= 5 ? 'unique' : d.tier >= 4 ? 'rare' : d.tier >= 2 ? 'magic' : 'normal'));
      bt.dataset.rarity = rarity;
      const packBadge = createRarityBadgeEl(rarity);
      if (packBadge) bt.append(packBadge);
      if (isSet) bt.classList.add('rarity-set');
      bt.addEventListener('pointerenter', (e) => {
        if ((e as PointerEvent).pointerType !== 'touch') this.showCardTooltip(st.item, bt);
      });
      bt.addEventListener('pointerleave', () => this.hideCardTooltip());

      grid.append(this.cell(bt, { from: 'inv', item: st.item, slot: n }));
    }

    panel.append(grid);

    const back = el('div', 'hero-return', S.hero.returnToPack);
    back.dataset.equipmentTarget = 'pack';
    back.onclick = () => {
      if (this.sel && this.sel.from === 'eq') {
        const intent = this.intent(this.sel);
        if (intent) {
          playPickupRustle();
          this.sel = null;
          this.submit(intent);
        }
      }
    };
    panel.append(back);

    return panel;
  }

  private detail(h: HeroState, sel: Sel): HTMLElement {
    const d = getItemDef(sel.item);
    const box = el('div', 'detail hero-compact-detail');
    if (!d) return box;

    const hdr = el('div', 'detail-header');
    const isSet = isSetItem(d.name);
    const rarity = isSet ? 'set' : (d.rarity ?? (d.tier >= 5 ? 'unique' : d.tier >= 4 ? 'rare' : d.tier >= 2 ? 'magic' : 'normal'));
    hdr.className = `detail-header rarity-${rarity}`;
    hdr.textContent = `${d.name} (${d.kind === Ik.Gear ? SLOT_NAMES[d.slot] : 'Item'}) · T${d.tier}`;
    box.append(hdr);

    const intent = this.intent(sel);
    const preview = equipmentPreview(h, this.ctx.sim().cb.hp[h.id] > 0, sel);
    const why = preview?.why ?? (sel.from === 'inv' ? blocker(h, sel.item) : 0);
    if (why) box.append(el('div', 'note', `⚠ ${WHY_TEXT[why]}`));
    if (preview && preview.replacement >= 0) box.append(el('p', 'note', `${S.hero.replaceEquipment} ${getItemDef(preview.replacement)?.name ?? ''}`));
    const acts = el('div', 'acts');
    if (preview) {
      const worn = sel.from === 'eq';
      const action = button(worn ? S.hero.unequip : S.hero.equip, worn ? 'act-unequip' : 'act-use', () => {
        if (intent) this.submit(intent);
      });
      action.disabled = !intent || why !== 0;
      acts.append(action);
    }
    if (sel.from === 'inv') {
      if (!preview) {
        const go = button(d.kind === Ik.Learn ? S.hero.learn : S.hero.use, 'act-use', () => this.act({ type: 'hero', op: 'use', item: sel.item }));
        go.disabled = why !== 0;
        acts.append(go);
      }
      acts.append(button(S.hero.drop, 'act-drop', () => this.act({ type: 'hero', op: 'drop', item: sel.item })));
    }
    box.append(acts);
    if (sel.from === 'inv') {
      box.append(el('div', 'note', S.hero.quickSlot));
      const qs = el('div', 'qs');
      for (let n = 0; n < 9; n++) qs.append(button(`F${n + 4}`, `qs${n}`, () => {
        this.ctx.setSlot(n, 100 + sel.item);
        this.ctx.toast(S.hero.slotSet);
      }));
      box.append(qs);
    }
    return box;
  }

  /** The creation sheet. `onStart` runs once with the choice. */
  showCreate(onStart: (cls: number, female: boolean, diff: number) => void): void {
    this.ctx.onOpen();
    this.close();
    let cls = 0;
    let female = false;
    let diff = 1;
    const draw = (): void => {
      const c = this.create;
      c.replaceChildren();
      const head = el('div', 'sheet-head');
      head.append(el('h2', '', S.hero.createTitle));
      c.append(head);
      const cols = el('div', 'cols');
      const left = el('div');
      const right = el('div');
      cols.append(left, right);
      const group = (title: string, names: readonly string[], cur: number, tips: readonly string[] | null, set: (n: number) => void): void => {
        left.append(el('h3', '', title));
        const row = el('div', 'choice');
        row.setAttribute('role', 'radiogroup');
        names.forEach((name, n) => {
          const b = button(name, `${title}${n}`, () => {
            set(n);
            draw();
            c.querySelector<HTMLElement>(`[data-k="${title}${n}"]`)?.focus();
          });
          b.setAttribute('aria-pressed', String(n === cur));
          if (tips) {
            this.ctx.tipOn(b, tips[n]);
          }
          row.append(b);
        });
        left.append(row);
        if (tips) left.append(el('p', 'note', tips[cur]));
      };
      group(S.hero.cls, S.hero.classes, cls, S.hero.classTips, (n) => (cls = n));
      group(S.hero.sex, S.hero.sexes, female ? 1 : 0, null, (n) => (female = n === 1));
      group(S.hero.diff, S.hero.diffs, diff, S.hero.diffTips, (n) => (diff = n));
      const st = startState(0, cls, female, diff);
      const d = derive(st);
      const spells = SPELLS.filter((_, sid) => heroKnowsSpell(st, sid)).map((s) => s.name).join(', ');
      right.append(el('h3', '', S.hero.attributes));
      const lines = el('div', 'lines');
      for (let k = 0; k < 4; k++) lines.append(line(S.hero.attrs[k], String(d.attr[k]), S.hero.attrTips[k]));
      lines.append(line(S.hp, String(d.hpMax)), line(S.mana, String(d.manaMax)), line(S.hero.weight, `${d.capacity}`), line(S.spellsBtn, spells));
      right.append(lines);
      c.append(cols);
      const go = button(S.hero.start, 'start', () => {
        this.create.hidden = true;
        onStart(cls, female, diff);
      });
      go.style.marginTop = '12px';
      go.style.width = '100%';
      c.append(go);
    };
    draw();
    this.create.hidden = false;
    this.create.querySelector<HTMLElement>('[data-k="start"]')?.focus();
  }
}
