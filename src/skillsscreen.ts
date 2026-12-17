import {
  SKILL_TIER_LEVEL_GATE,
  canAllocateSkill,
  createSkillTreeState,
  getBranchPoints,
  getTotalAllocatedPoints,
  respecCost,
  skillClassForHero,
} from './skills/engine';
import {
  SKILL_ATLAS,
  SKILL_CLASS_META,
  frameToRect,
  skillIconSpanAt,
  skillNodeIconRect,
} from './skills/icons';
import { getSkillNode, getSkillTreeForClass } from './skills/trees';
import type { SkillBranch, SkillClass, SkillNodeDef, SkillTreeState, SkillType } from './skills/types';
import type { Command, Sim } from './sim/sim';

/**
 * Q149: per-class Skills screen.
 *
 * One screen per class, driven by `src/skills/trees.ts`: only the hero's own
 * three branches and nodes are rendered (no shared 5-sphere grimoire here),
 * every node carries its own icon from `public/skillicons/skillicons.png`,
 * and rank-up buttons explain requirements / rank / cost and are enabled only
 * when `canAllocateSkill` allows the purchase. Clicking a button sends the
 * real `class_skill` hero command, so ranks persist through the normal save.
 */

export interface SkillReqView {
  readonly id: string;
  readonly name: string;
  readonly rank: number;
  readonly met: boolean;
}

export interface SkillNodeView {
  readonly id: string;
  readonly name: string;
  readonly branch: string;
  readonly type: SkillType;
  readonly tier: number;
  readonly maxRank: number;
  readonly rank: number;
  readonly canRank: boolean;
  readonly reason: string;
  readonly desc: string;
  readonly needLevel: number;
  readonly reqs: readonly SkillReqView[];
  readonly reqText: string;
  readonly reqMet: boolean;
  readonly synergies: readonly { readonly id: string; readonly name: string; readonly rank: number }[];
  readonly synergyText: string;
  readonly frame: string;
  readonly x: number;
  readonly y: number;
  readonly costPoints: number;
  readonly castNote: string | null;
}

export interface SkillBranchView {
  readonly name: string;
  readonly points: number;
  readonly nodes: readonly SkillNodeView[];
}

export interface ClassSkillsView {
  readonly cls: SkillClass;
  readonly label: string;
  readonly tagline: string;
  readonly level: number;
  readonly points: number;
  readonly spent: number;
  readonly respecGold: number;
  readonly branches: readonly SkillBranchView[];
}

function baseUrl(): string {
  return typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : './';
}

function esc(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Build the view model for one class tree state. Pure: used by the UI and tests. */
export function buildClassSkillsView(state: SkillTreeState): ClassSkillsView {
  const meta = SKILL_CLASS_META[state.cls];
  const nodes = getSkillTreeForClass(state.cls);
  const order: string[] = [];
  const byBranch = new Map<string, SkillNodeDef[]>();
  for (const node of nodes) {
    if (!byBranch.has(node.branch)) {
      order.push(node.branch);
      byBranch.set(node.branch, []);
    }
    byBranch.get(node.branch)!.push(node);
  }

  const branches: SkillBranchView[] = order.map((branch) => {
    const list = [...byBranch.get(branch)!].sort((a, b) => a.tier - b.tier || a.id.localeCompare(b.id));
    return {
      name: branch,
      points: getBranchPoints(state, branch as SkillBranch),
      nodes: list.map((node) => {
        const rank = state.ranks[node.id] ?? 0;
        const check = canAllocateSkill(state, node.id);
        const needLevel = SKILL_TIER_LEVEL_GATE[Math.max(0, Math.min(4, node.tier - 1))] ?? 1;
        const reqs: SkillReqView[] = node.requires.map((reqId) => {
          const reqNode = getSkillNode(reqId);
          const reqRank = state.ranks[reqId] ?? 0;
          return { id: reqId, name: reqNode?.name ?? reqId, rank: reqRank, met: reqRank >= 1 };
        });
        const reqParts: string[] = [];
        if (needLevel > 1) reqParts.push(`Hero Lv ${needLevel}`);
        for (const r of reqs) reqParts.push(`${r.name} (rank ${r.rank})`);
        const reqMet = state.level >= needLevel && reqs.every((r) => r.met);
        const reqText = reqParts.length ? reqParts.join(' · ') : 'none';
        const synergies = node.synergies.map((synId) => ({
          id: synId,
          name: getSkillNode(synId)?.name ?? synId,
          rank: state.ranks[synId] ?? 0,
        }));
        const synergyText = synergies.length
          ? `Synergy +6% per rank: ${synergies.map((s) => `${s.name} (rank ${s.rank})`).join(', ')}`
          : '';
        const icon = skillNodeIconRect(node.id);
        let castNote: string | null = null;
        if (node.type === 'active') castNote = node.legacyId ? 'Castable' : 'No castable skill yet';
        return {
          id: node.id,
          name: node.name,
          branch: node.branch,
          type: node.type,
          tier: node.tier,
          maxRank: node.maxRank,
          rank,
          canRank: check.ok,
          reason: check.ok ? '' : (check.reason ?? 'Unavailable'),
          desc: node.desc,
          needLevel,
          reqs,
          reqText,
          reqMet,
          synergies,
          synergyText,
          frame: icon?.frame ?? '',
          x: icon?.x ?? 0,
          y: icon?.y ?? 0,
          costPoints: 1,
          castNote,
        };
      }),
    };
  });

  return {
    cls: state.cls,
    label: meta.label,
    tagline: meta.tagline,
    level: state.level,
    points: state.availablePoints,
    spent: getTotalAllocatedPoints(state),
    respecGold: respecCost(state.level, state.respecCount),
    branches,
  };
}

/** View model for a live hero (class from `cls`, ranks from `classSkills`, points from `skillPoints`). */
export function buildHeroClassSkillsView(
  hero: { cls: number; level?: number; skillPoints?: number; classSkills?: Record<string, number>; skillRespecs?: number } | null,
): ClassSkillsView | null {
  if (!hero) return null;
  const cls = skillClassForHero(hero.cls);
  const base = createSkillTreeState(cls, hero.level ?? 1, hero.classSkills ?? {}, [], hero.skillRespecs ?? 0);
  const state: SkillTreeState =
    hero.skillPoints !== undefined ? { ...base, availablePoints: hero.skillPoints } : base;
  return buildClassSkillsView(state);
}

/** Sprite icon span backed by `public/skillicons/skillicons.png` (64x64 cells). */
export function skillIconSpan(frame: string, base = baseUrl(), extraClass = ''): string {
  const rect = frame ? frameToRect(frame) : null;
  if (!rect) return '';
  return skillIconSpanAt(frame, SKILL_ATLAS.cell, extraClass, base);
}

/** Full class Skills panel markup. Pure string builder so tests can assert classes/nodes/icons. */
export function renderClassSkillsHtml(
  view: ClassSkillsView,
  opts: { baseUrl?: string; showSpellbook?: boolean } = {},
): string {
  const base = opts.baseUrl ?? baseUrl();
  const maxTier = 5;
  const branchHtml = view.branches
    .map((branch) => {
      const cards = branch.nodes
        .map((n) => {
          const stateClass = [
            'q149-node',
            n.rank > 0 ? 'is-learned' : '',
            n.canRank ? 'is-ready' : '',
            n.rank >= n.maxRank ? 'is-maxed' : '',
            n.reqMet ? '' : 'req-locked',
          ]
            .filter(Boolean)
            .join(' ');
          const btnLabel = n.rank >= n.maxRank ? 'Max Rank' : `Rank Up · ${n.costPoints} pt`;
          const status =
            n.rank >= n.maxRank
              ? 'Max rank reached'
              : n.canRank
                ? 'Ready to rank up'
                : n.reason;
          return `<article class="${stateClass}" data-skill-id="${esc(n.id)}" data-branch="${esc(n.branch)}" data-tier="${n.tier}" data-type="${n.type}" data-rank="${n.rank}" data-max-rank="${n.maxRank}" data-can-rank="${n.canRank ? '1' : '0'}" data-frame="${esc(n.frame)}" data-x="${n.x}" data-y="${n.y}">
            <div class="q149-node-top">
              ${skillIconSpan(n.frame, base)}
              <div class="q149-node-head">
                <div class="q149-node-name-row">
                  <h4 class="q149-node-name">${esc(n.name)}</h4>
                  <span class="q149-type-badge q149-type-${n.type}">${n.type === 'active' ? 'Active' : 'Passive'}</span>
                </div>
                <div class="q149-node-meta">
                  <span class="q149-rank">Rank ${n.rank}/${n.maxRank}</span>
                  <span class="q149-tier">Tier ${n.tier} · Lv ${n.needLevel}</span>
                </div>
                <div class="q149-rank-pips" aria-hidden="true">${Array.from({ length: n.maxRank }, (_, i) => `<i class="${i < n.rank ? 'on' : ''}"></i>`).join('')}</div>
              </div>
            </div>
            <p class="q149-desc">${esc(n.desc)}</p>
            <div class="q149-req ${n.reqMet ? 'req-met' : 'req-unmet'}"><b>Requires:</b> ${esc(n.reqText)}${n.castNote ? ` <span class="q149-cast-note${n.castNote === 'Castable' ? ' castable' : ''}">${esc(n.castNote)}</span>` : ''}</div>
            ${n.synergyText ? `<div class="q149-synergy">${esc(n.synergyText)}</div>` : ''}
            <div class="q149-action">
              <span class="q149-cost">Cost: ${n.costPoints} skill point${n.costPoints === 1 ? '' : 's'}</span>
              <button type="button" class="q149-rank-btn${n.canRank ? ' is-ready' : ''}" data-skill-node="${esc(n.id)}" data-cost="${n.costPoints}" aria-label="Rank up ${esc(n.name)}"${n.canRank ? '' : ' disabled'}>${esc(btnLabel)}</button>
            </div>
            <div class="q149-status" data-status="${n.canRank ? 'ready' : n.rank >= n.maxRank ? 'maxed' : 'locked'}">${esc(status)}</div>
          </article>`;
        })
        .join('\n');
      return `<section class="q149-branch" data-branch="${esc(branch.name)}">
          <header class="q149-branch-head">
            <h3 class="q149-branch-name">${esc(branch.name)}</h3>
            <span class="q149-branch-pts">${branch.points} pt${branch.points === 1 ? '' : 's'} spent</span>
          </header>
          <div class="q149-nodes">
          ${cards}
          </div>
        </section>`;
    })
    .join('\n');

  const showSpellbook =
    Boolean(opts.showSpellbook) && (view.cls === 'mage' || view.cls === 'necromancer');
  const spellbookBtn = showSpellbook
    ? `<button type="button" class="q149-spellbook-btn" data-q149-spellbook aria-label="Open spellbook">📖 Spellbook</button>`
    : '';

  return `<div class="q149-skills-backdrop" data-q149-close></div>
  <div class="q149-skills-panel" role="dialog" aria-modal="true" aria-label="${esc(view.label)} Skills" data-cls="${view.cls}">
    <header class="q149-skills-head">
      <div class="q149-skills-title">
        <span class="q149-class-seal q149-seal-${view.cls}">${esc(view.label)}</span>
        <div class="q149-skills-heading">
          <h2 class="q149-skills-h2">${esc(view.label)} Skills</h2>
          <p class="q149-skills-tagline">${esc(view.tagline)}</p>
        </div>
      </div>
      <div class="q149-skills-meta">
        <span class="q149-points" data-points="${view.points}">Skill Points: <b>${view.points}</b></span>
        <span class="q149-spent">Spent: ${view.spent} · Hero Lv ${view.level}</span>
        ${spellbookBtn}
        <button type="button" class="q149-close-btn" data-q149-close aria-label="Close Skills">✕</button>
      </div>
    </header>
    <div class="q149-skills-legend">
      Only ${esc(view.label)} skills · Each rank costs 1 skill point · +1 point per hero level · Tier gates: Lv ${SKILL_TIER_LEVEL_GATE.slice(0, maxTier).join(' / ')} · Town respec: ${view.respecGold} gold
    </div>
    <div class="q149-branches" data-cls="${view.cls}">
      ${branchHtml}
    </div>
  </div>`;
}

export interface ClassSkillsUiOptions {
  sim: () => Sim;
  queue: (cmd: Command) => void;
  toast: (msg: string) => void;
  onOpen?: () => void;
  onClose?: () => void;
  openSpellbook?: () => void;
}

export class ClassSkillsUi {
  private readonly opt: ClassSkillsUiOptions;
  private readonly root: HTMLElement;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(opt: ClassSkillsUiOptions) {
    this.opt = opt;
    let el = document.getElementById('class-skills-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'class-skills-modal';
      el.className = 'q149-skills-modal';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Class Skills');
      el.hidden = true;
      document.body.append(el);
    }
    this.root = el;
    this.root.onclick = (ev) => this.handleClick(ev);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(): void {
    this.root.hidden = false;
    this.opt.onOpen?.();
    this.render();
  }

  close(): void {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.clearTimers();
    this.opt.onClose?.();
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  refresh(): void {
    if (this.isOpen) this.render();
  }

  private clearTimers(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  private render(): void {
    const hero = this.opt.sim().hero ?? null;
    const view = buildHeroClassSkillsView(hero);
    if (!view) {
      this.root.innerHTML = `<div class="q149-skills-backdrop" data-q149-close></div><div class="q149-skills-panel q149-skills-empty" role="dialog" aria-label="Skills"><p>No hero yet.</p><button type="button" class="q149-close-btn" data-q149-close aria-label="Close Skills">✕</button></div>`;
      return;
    }
    const showSpellbook = Boolean(this.opt.openSpellbook) && (view.cls === 'mage' || view.cls === 'necromancer');
    this.root.innerHTML = renderClassSkillsHtml(view, { baseUrl: baseUrl(), showSpellbook });
  }

  private handleClick(ev: MouseEvent): void {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-q149-close]')) {
      this.close();
      return;
    }
    if (target.closest('[data-q149-spellbook]')) {
      this.close();
      this.opt.openSpellbook?.();
      return;
    }
    const btn = target.closest<HTMLButtonElement>('button[data-skill-node]');
    if (!btn || btn.disabled) return;
    const skillId = btn.dataset.skillNode;
    if (!skillId) return;
    const hero = this.opt.sim().hero ?? null;
    const view = buildHeroClassSkillsView(hero);
    const node = view?.branches.flatMap((b) => b.nodes).find((n) => n.id === skillId);
    if (!view || !node?.canRank) return;
    this.opt.queue({ type: 'hero', op: 'class_skill', skillId });
    this.opt.toast(`${node.name} Rank ${node.rank + 1}/${node.maxRank}`);
    this.clearTimers();
    // The sim applies the queued hero command on the next tick; refresh right after.
    for (const ms of [80, 250, 600]) {
      this.timers.push(setTimeout(() => this.refresh(), ms));
    }
  }
}
