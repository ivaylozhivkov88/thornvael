import { heroEnding } from './herovoice';
import { resolveDialogueVoiceClip } from './audio-catalog';
import { paket12MercByMercId } from './data/paket12-actors';
/** Flavour text for campaign missions (Gemini packs 4a/4b, imported to public/data/content/missions.json). Optional: the game plays without it. */
export interface Scene {
  speaker: string;
  line: string;
}
/** One authored boss phase: the hp threshold that opens it and the lines the boss shouts. */
export interface BossPhase {
  hp_pct: number;
  line?: string;
  taunt_barks?: string[];
}

/** One authored special attack: what the boss shouts before it lands and once it connects. */
export interface BossCallout {
  name: string;
  telegraph_line: string;
  hit_line: string;
}

/** Story-boss data the runtime needs mid-fight (the dialogue scenes stay in intro/victory_epilogue). */
export interface BossContent {
  id: string;
  title?: string;
  /** Descending hp_pct thresholds, as authored in bosses.json. */
  phases: BossPhase[];
  /** Authored special attacks; each phase surge plays one, cycling the list. */
  special_callouts?: BossCallout[];
  loot_flavor?: string;
  /** boss-dialogue.json phase_lines (CB8 voice wiring; played at phase surges). */
  dialoguePhaseLines?: string[];
  /** boss-dialogue.json death_line (CB8 voice wiring; played on death). */
  deathLine?: string;
  /** boss-dialogue.json taunt_class by hero class name (CB8 voice wiring; played on engage). */
  tauntByClass?: Record<string, string>;
}

/**
 * A mission-defining choice the player makes in the field (QUESTS.md batches 1-6).
 * The chosen side is recorded as a campaign flag and changes the debrief and later dialogue.
 */
export interface OptionalChoice {
  prompt: string;
  a: string;
  b: string;
  effect_a?: string;
  effect_b?: string;
  /** Campaign flag set when the player picks each side. */
  flag_a: string;
  flag_b: string;
  /** When the prompt opens: after the opening briefing, or mid-mission. Default 'start'. */
  when?: 'start' | 'mid';
  /** Extra victory epilogue lines for the side the player chose. */
  epilogue_a?: Scene[];
  epilogue_b?: Scene[];
}

export interface MissionContent {
  intro_scene?: Scene[];
  victory_epilogue?: Scene[];
  defeat_line?: string;
  boss?: BossContent;
  optional_choice?: OptionalChoice;
  /** First debrief line in THE LEDGER's voice, when the mission authors one. */
  ledger_line?: string;
}

/**
 * Index of the phase in effect at `hpPct`: the last threshold the boss has crossed
 * (lowest hp_pct that is still >= current hp). -1 above every threshold.
 * Thresholds are authored descending, but the pick does not depend on order.
 */
export function bossPhaseAtHp(phases: readonly BossPhase[], hpPct: number): number {
  let idx = -1;
  let best = Infinity;
  for (let i = 0; i < phases.length; i++) {
    const at = phases[i].hp_pct;
    if (at >= hpPct && at < best) {
      best = at;
      idx = i;
    }
  }
  return idx;
}

/**
 * The authored special attack behind the n-th phase surge. The list is shorter than
 * the phase list for most bosses, so it cycles; an absent list means no callouts.
 */
export function bossCalloutAt(
  callouts: readonly BossCallout[] | undefined,
  index: number,
): BossCallout | undefined {
  if (!callouts || callouts.length === 0) return undefined;
  return callouts[((index % callouts.length) + callouts.length) % callouts.length];
}

/** Drop-log line for a slain story boss: its title, then the authored loot flavour. */
export function bossDropLine(boss: BossContent): string | null {
  const flavor = boss.loot_flavor?.trim();
  if (!flavor) return null;
  const title = boss.title?.trim() || boss.id;
  return `${title}: ${flavor}`;
}

/** Raw shape of public/data/content/cutscene-scripts.json (Act I beats carry a mission trigger). */
export interface CutsceneScript {
  id: string;
  act?: number;
  mission?: string;
  timing?: 'intro' | 'epilogue';
  lines?: Scene[];
  camera_notes?: string;
}

/** A scene script bound to a campaign mission trigger. */
export interface ScriptedScene {
  id: string;
  mission: string;
  timing: 'intro' | 'epilogue';
  lines: Scene[];
}

type CampaignNodeRef = {
  id: string;
  map?: string;
  act?: number;
  kind?: string;
  /** One-time arrival scene for a town node, loaded as its intro scene. */
  arrival_scene?: Scene[];
};
let cachedCampaignNodes: Promise<{ nodes: CampaignNodeRef[] }> | null = null;

const sceneKey = (line: Scene): string => `${line.speaker}\u0000${line.line}`;

/**
 * Adapts cutscene-scripts.json to the mission scene format. Only entries that name a real campaign
 * mission (Act I beats plus the Act III/IV records bound by T-034 piece 3 and T-035 piece 3) become
 * playable; the rest stay available as loaded data.
 */
export function normalizeCutsceneScripts(raw: unknown, nodes: readonly CampaignNodeRef[]): ScriptedScene[] {
  if (!Array.isArray(raw)) return [];
  const known = new Set(nodes.map((n) => n.id));
  const seen = new Set<string>();
  const out: ScriptedScene[] = [];
  for (const entry of raw as CutsceneScript[]) {
    if (!entry || typeof entry.id !== 'string' || !entry.id.trim() || seen.has(entry.id)) continue;
    if (typeof entry.mission !== 'string' || !known.has(entry.mission)) continue;
    const lines = Array.isArray(entry.lines)
      ? entry.lines
          .filter((l) => l && typeof l.speaker === 'string' && typeof l.line === 'string')
          .map((l) => ({ speaker: l.speaker, line: l.line }))
          .filter((l) => l.speaker.trim().length > 0 && l.line.trim().length > 0)
      : [];
    if (lines.length === 0) continue;
    seen.add(entry.id);
    out.push({
      id: entry.id,
      mission: entry.mission,
      timing: entry.timing === 'epilogue' ? 'epilogue' : 'intro',
      lines,
    });
  }
  return out;
}

/** Appends scene lines that are not already present, so two packs can never play the same line twice. */
export function appendSceneLines(dest: Scene[], extra: readonly Scene[]): Scene[] {
  const have = new Set(dest.map(sceneKey));
  for (const line of extra) {
    const key = sceneKey(line);
    if (have.has(key)) continue;
    have.add(key);
    dest.push(line);
  }
  return dest;
}

export const scriptedScenesFor = (
  scripts: readonly ScriptedScene[],
  mission: string,
  timing: ScriptedScene['timing'],
): ScriptedScene[] => scripts.filter((s) => s.mission === mission && s.timing === timing);

/**
 * Splits an intro scene into the beats that stay as modal dialogue and the lines
 * delivered as non-blocking dispatch cards once the player has control (T-045).
 * Nothing is dropped: opening + dispatch is always the original scene in order.
 */
export function splitBriefingScene(
  scene: readonly Scene[],
  maxOpening = 1,
): { opening: Scene[]; dispatch: Scene[] } {
  const openingCount = Math.min(scene.length, Math.max(0, maxOpening));
  return {
    opening: scene.slice(0, openingCount),
    dispatch: scene.slice(openingCount),
  };
}

/** The steps the mission briefing player walks through; the last one closes the scene. */
export function sceneSteps(scene: readonly Scene[]): { speaker: string; line: string; last: boolean }[] {
  return scene.map((s, i) => ({
    speaker: s.speaker,
    line: s.line,
    last: i === scene.length - 1,
  }));
}

const prettySpeaker = (s: string): string =>
  s === 'narrator'
    ? 'Narrator'
    : s === 'the-ledger'
      ? 'THE LEDGER'
      : s === 'hero'
        ? 'Hero'
        : s
            .replace(/^npc-/, '')
            .split('-')
            .filter(Boolean)
            .map((w) => w[0].toUpperCase() + w.slice(1))
            .join(' ') || 'Narrator';
export const speakerName = prettySpeaker;

function fetchCampaignData(): Promise<{ nodes: CampaignNodeRef[] }> {
  if (!cachedCampaignNodes) {
    cachedCampaignNodes = fetch(`${import.meta.env.BASE_URL}data/campaign.json`)
      .then((r) => r.json() as Promise<{ nodes: CampaignNodeRef[] }>)
      .catch((err) => {
        cachedCampaignNodes = null;
        throw err;
      });
  }
  return cachedCampaignNodes;
}

/** Finds a campaign node by id first, then by map name. Act I shares one map, so the node id is authoritative. */
function resolveNode<T extends CampaignNodeRef>(nodes: readonly T[], ref: string | null | undefined): T | undefined {
  if (!ref) return undefined;
  return nodes.find((n) => n.id === ref) ?? nodes.find((n) => n.map === ref);
}

/**
 * Looks a mission up by its campaign node id or, for a standalone map, by map name.
 * Act I plays on the continuous `act1-world`, so pass the campaign node id (`nodeId`) there.
 */
export async function loadMissionContent(
  map: string | null,
  nodeId?: string | null,
): Promise<MissionContent | null> {
  if (!map && !nodeId) return null;
  try {
    const base = import.meta.env.BASE_URL;
    const [camp, all, bosses, endings, texts, bossLines, scripted] = await Promise.all([
      fetchCampaignData(),
      fetch(`${base}data/content/missions.json`).then((r) => r.json()),
      fetch(`${base}data/content/bosses.json`)
        .then((r) => r.json())
        .catch(() => ({})),
      fetch(`${base}data/content/act-endings.json`)
        .then((r) => r.json())
        .catch(() => []),
      fetch(`${base}data/content/mission-texts.json`)
        .then((r) => r.json())
        .catch(() => []),
      fetch(`${base}data/content/boss-dialogue.json`)
        .then((r) => r.json())
        .catch(() => []),
      fetch(`${base}data/content/cutscene-scripts.json`)
        .then((r) => r.json())
        .catch(() => []),
    ]);
    const scripts = normalizeCutsceneScripts(scripted, camp.nodes);
    const nodes = camp.nodes;
    const node = resolveNode(nodes, nodeId) ?? nodes.find((n) => n.map === map);
    if (!node) return null;
    const base0: MissionContent = { ...(all[node.id] ?? {}) };
    if (node.kind === 'town' && node.arrival_scene?.length)
      base0.intro_scene = [...(base0.intro_scene ?? []), ...node.arrival_scene];
    // Pack 11 mission texts: briefing opens the intro, win/loss debriefs close the mission.
    const mt = (
      texts as {
        mission_id: string;
        briefing?: string;
        debrief_win?: string;
        debrief_loss?: string;
      }[]
    ).find((t) => t.mission_id === node.id);
    if (mt) {
      if (mt.briefing) base0.intro_scene = [{ speaker: 'narrator', line: mt.briefing }, ...(base0.intro_scene ?? [])];
      if (mt.debrief_win)
        base0.victory_epilogue = [
          ...(base0.ledger_line ? [{ speaker: 'the-ledger', line: base0.ledger_line }] : []),
          { speaker: 'narrator', line: mt.debrief_win },
          ...(base0.victory_epilogue ?? []),
        ];
      if (mt.debrief_loss)
        base0.defeat_line = base0.defeat_line ? `${mt.debrief_loss} ${base0.defeat_line}` : mt.debrief_loss;
    }
    const boss = Object.values(
      bosses as Record<
        string,
        {
          id?: string;
          title?: string;
          mission: string;
          pre_fight?: Scene[];
          phases?: BossPhase[];
          special_callouts?: BossCallout[];
          death_scene?: Scene[];
          hero_reaction?: string;
          loot_flavor?: string;
        }
      >,
    ).find((b) => b.mission === node.id);
    if (boss) {
      base0.intro_scene = [...(base0.intro_scene ?? []), ...(boss.pre_fight ?? [])];
      const bossKey = Object.keys(bosses as Record<string, { mission: string }>).find(
        (k) => (bosses as Record<string, { mission: string }>)[k].mission === node.id,
      );
      // Mid-fight data: phases change the boss's behaviour, loot_flavor closes its drop line.
      base0.boss = {
        id: boss.id ?? bossKey ?? '',
        title: boss.title,
        phases: boss.phases ?? [],
        special_callouts: boss.special_callouts ?? [],
        loot_flavor: boss.loot_flavor,
      };
      const bl = (
        bossLines as {
          boss?: string;
          intro?: string;
          phase_lines?: string[];
          death_line?: string;
          taunt_class?: Record<string, string>;
        }[]
      ).find((b) => b.boss === bossKey);
      if (bl?.intro)
        (base0.intro_scene as Scene[]).push({
          speaker: bossKey ?? 'boss',
          line: bl.intro,
        });
      // CB8: boss-dialogue phase/death/taunt lines are voiced by the runtime at
      // the phase surge, death and first-engage moments (main.ts boss runtime).
      if (bl?.phase_lines?.length) base0.boss.dialoguePhaseLines = bl.phase_lines;
      if (bl?.death_line) base0.boss.deathLine = bl.death_line;
      if (bl?.taunt_class) base0.boss.tauntByClass = bl.taunt_class;
      const reaction = boss.hero_reaction ? [{ speaker: 'hero', line: boss.hero_reaction }] : [];
      base0.victory_epilogue = [...(base0.victory_epilogue ?? []), ...(boss.death_scene ?? []), ...reaction];
    }
    // The last mission of an act closes it. An act ending already carries the
    // whole closing narration, so the shorter act epilogue and the cutscene end
    // are only fallbacks: appending all three made one epilogue name the ford,
    // Ashbrook and Redmarsh in a single breath.
    const missions = nodes.filter((n) => n.kind === 'mission' && n.act === node.act);
    const isLast = missions[missions.length - 1]?.id === node.id;
    const end = (endings as { act: number; title: string; text: string; cliffhanger?: string }[]).find(
      (e) => e.act === node.act,
    );
    // Pack 13 act cutscenes: the first mission of an act opens with the act-start scene; the last closes with the act-end scene only when no act ending exists.
    try {
      const cs = (await (await fetch(`${base}data/content/cutscenes.json`)).json()) as {
        act: number;
        timing: string;
        lines: Scene[];
      }[];
      const first = nodes.filter((n) => n.kind === 'mission' && n.act === node.act)[0]?.id === node.id;
      const st = first ? cs.find((c) => c.act === node.act && c.timing === 'start') : undefined;
      const en = isLast && !end ? cs.find((c) => c.act === node.act && c.timing === 'end') : undefined;
      if (st) base0.intro_scene = [...st.lines, ...(base0.intro_scene ?? [])];
      if (en) base0.victory_epilogue = [...(base0.victory_epilogue ?? []), ...en.lines];
    } catch {
      /* optional */
    }
    // Mission-bound scripted beats (cutscene-scripts.json). cutscenes.json is merged first,
    // so an identical line there wins and a scene never plays twice.
    const scriptedIntro = scriptedScenesFor(scripts, node.id, 'intro').flatMap((sc) => sc.lines);
    if (scriptedIntro.length > 0) {
      base0.intro_scene = appendSceneLines(base0.intro_scene ?? [], scriptedIntro);
    }
    // Scripted act beats run before the closing narration, so the act ending is the final word.
    const scriptedEpilogue = scriptedScenesFor(scripts, node.id, 'epilogue').flatMap((sc) => sc.lines);
    if (scriptedEpilogue.length > 0) {
      base0.victory_epilogue = appendSceneLines(base0.victory_epilogue ?? [], scriptedEpilogue);
    }
    if (isLast && !end) {
      try {
        const epi = (
          (await (await fetch(`${base}data/content/act-epilogues.json`)).json()) as {
            act: number;
            title: string;
            text: string;
          }[]
        ).find((e) => e.act === node.act);
        if (epi)
          base0.victory_epilogue = [
            ...(base0.victory_epilogue ?? []),
            { speaker: 'narrator', line: `${epi.title}\n${epi.text}` },
          ];
      } catch {
        /* optional */
      }
    }
    if (node.act === 4 && isLast) {
      const ce = await heroEnding();
      if (ce) base0.victory_epilogue = [...(base0.victory_epilogue ?? []), { speaker: 'narrator', line: ce }];
    }
    if (end && isLast) {
      base0.victory_epilogue = [
        ...(base0.victory_epilogue ?? []),
        {
          speaker: 'narrator',
          line: `${end.title}
${end.text}${
  end.cliffhanger
    ? `
${end.cliffhanger}`
    : ''
}`,
        },
      ];
    }
    return Object.keys(base0).length ? base0 : null;
  } catch {
    return null;
  }
}

/** Item flavor/inspect text from content/item-flavor.json, keyed by item name. Empty until loaded. */
export interface ItemFlavor {
  flavor?: string;
  inspect?: string;
}
let itemFlavor: Record<string, ItemFlavor> = {};
export const getItemFlavor = (name: string): ItemFlavor | undefined => itemFlavor[name];
export async function loadItemFlavor(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/item-flavor.json`);
    if (r.ok) itemFlavor = await r.json();
  } catch {
    /* flavor is optional */
  }
}

/** Death quotes and loading tips (content/death-quotes.json, loading-tips.json) for the defeat screen. */
let deathQuotes: { quote: string; source: string }[] = [];
let loadingTips: { tip: string }[] = [];
export async function loadFlavorLists(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  try {
    deathQuotes = await (await fetch(`${base}data/content/death-quotes.json`)).json();
  } catch {
    /* optional */
  }
  try {
    loadingTips = await (await fetch(`${base}data/content/loading-tips.json`)).json();
  } catch {
    /* optional */
  }
  try {
    const more = (await (await fetch(`${base}data/content/tips-2.json`)).json()) as { text: string }[];
    loadingTips = loadingTips.concat(more.map((t) => ({ tip: t.text })));
  } catch {
    /* optional */
  }
  try {
    const ls = (await (await fetch(`${base}data/content/loading-screens.json`)).json()) as { text: string }[];
    loadingTips = loadingTips.concat(ls.map((t) => ({ tip: t.text })));
  } catch {
    /* optional */
  }
}
const pick = <T>(a: T[]): T | undefined => (a.length ? a[Math.floor(Math.random() * a.length)] : undefined);
/** UI-only randomness (never feeds the sim). */
export function defeatFlavor(): string {
  const q = pick(deathQuotes),
    t = pick(loadingTips);
  return [q ? `"${q.quote}" - ${q.source}` : '', t ? `Tip: ${t.tip}` : ''].filter(Boolean).join('\n');
}

/** Difficulty flavor (content/difficulty-flavor.json). diff index 0 easy, 1 normal, 2 hard. */
let diffFlavor: {
  level: string;
  on_select: string[];
  on_death: string[];
  on_win: string[];
}[] = [];
export async function loadDifficultyFlavor(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/difficulty-flavor.json`);
    if (r.ok) diffFlavor = await r.json();
  } catch {
    /* optional */
  }
}
export function difficultyLine(kind: 'on_select' | 'on_death' | 'on_win', diff: number): string | undefined {
  const lv = ['easy', 'normal', 'hard', 'nightmare'][diff] ?? 'normal';
  return pick(diffFlavor.find((d) => d.level === lv)?.[kind] ?? []);
}

/** Bestiary entries (content/monster-codex.json). Empty until loaded. */
export interface MonsterCodexEntry {
  id: string;
  name: string;
  codex: string;
  weakness?: string;
  special?: string;
  loot_theme?: string;
}
let monsterCodex: MonsterCodexEntry[] = [];
export const getMonsterCodex = (): MonsterCodexEntry[] => monsterCodex;
export async function loadMonsterCodex(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/monster-codex.json`);
    if (r.ok) monsterCodex = await r.json();
  } catch {
    /* optional */
  }
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/bestiary-extra.json`);
    if (r.ok) {
      const have = new Set(monsterCodex.map((m) => m.id));
      for (const b of (await r.json()) as {
        id: string;
        name: string;
        behavior: string;
        lore: string;
        weakness?: string;
      }[]) {
        if (!have.has(b.id))
          monsterCodex.push({
            id: b.id,
            name: b.name,
            codex: `${b.lore} ${b.behavior}`,
            weakness: b.weakness,
          });
      }
    }
  } catch {
    /* optional */
  }
}

/** Spell flavor text (content/spell-text.json), keyed by spell name. Empty until loaded. */
export interface SpellText {
  name: string;
  tooltip?: string;
  flavor?: string;
  cast_line?: string;
}
let spellText: Record<string, SpellText> = {};
export const getSpellText = (name: string): SpellText | undefined => spellText[name];
export async function loadSpellText(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/spell-text.json`);
    if (r.ok) spellText = Object.fromEntries(((await r.json()) as SpellText[]).map((x) => [x.name, x]));
  } catch {
    /* optional */
  }
}

/** Codex lore entries (content/codex-entries.json + codex-missing.json). Empty until loaded. */
export interface CodexLore {
  id: string;
  category: string;
  title: string;
  body: string;
  act?: number;
  unlock_hint?: string;
}
let codexLore: CodexLore[] = [];
export const getCodexLore = (): CodexLore[] => codexLore;
export async function loadCodexLore(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  const out: CodexLore[] = [];
  for (const f of ['codex-entries', 'codex-entries-2', 'codex-missing']) {
    try {
      const r = await fetch(`${base}data/content/${f}.json`);
      if (r.ok) out.push(...((await r.json()) as CodexLore[]));
    } catch {
      /* optional */
    }
  }
  try {
    const books = (await (await fetch(`${base}data/content/lore-books.json`)).json()) as {
      id: string;
      title: string;
      author?: string;
      text: string;
      act?: number;
    }[];
    for (const b of books)
      out.push({
        id: b.id,
        category: 'book',
        title: b.title,
        body: `${b.author ? `By ${b.author}. ` : ''}${b.text}`,
        act: b.act,
      });
  } catch {
    /* optional */
  }
  try {
    const facs = (await (await fetch(`${base}data/content/factions.json`)).json()) as {
      id: string;
      name: string;
      desc: string;
      ranks?: string[];
    }[];
    for (const f of facs)
      out.push({
        id: f.id,
        category: 'faction',
        title: f.name,
        body: `${f.desc}${f.ranks?.length ? ` Ranks: ${f.ranks.join(', ')}.` : ''}`,
      });
  } catch {
    /* optional */
  }
  try {
    const tl = (await (await fetch(`${base}data/content/timeline.json`)).json()) as { year: string; event: string }[];
    out.push({
      id: 'timeline',
      category: 'history',
      title: 'Timeline of Thornvael',
      body: tl.map((t) => `${t.year}: ${t.event}`).join('\n'),
    });
  } catch {
    /* optional */
  }
  codexLore = out;
}

/** Town ambient lines (content/town-barks.json), keyed by town name. */
let townBarks: { town: string; kind: string; line: string }[] = [];
const ACT_HUB_SLUGS = ['thornwick', 'redmarsh', 'oakhaven', 'ironcamp'] as const;
export async function loadTownBarks(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/town-barks.json`);
    if (r.ok) townBarks = await r.json();
  } catch {
    /* optional */
  }
}
/**
 * One random ambient line for the town whose display name matches (UI-only randomness).
 * Mission towns (e.g. "Outer Bastion") have no barks of their own, so when no town
 * matches they borrow the current act's hub-town pool: this keeps the authored-
 * greeting-else-reaction-else-town-bark fallback reachable outside the four hubs.
 */
export function townBark(townName: string, act = 1): string | undefined {
  const key = townName.toLowerCase();
  let list = townBarks.filter((b) => {
    const slug = b.town.replace('town-', '');
    if (key.includes(slug)) return true;
    if (slug === 'ironcamp' && (key.includes('highcrest') || key.includes('citadel'))) return true;
    return false;
  });
  if (list.length === 0) {
    const index = Math.max(0, Math.min(ACT_HUB_SLUGS.length - 1, Math.floor(act) - 1));
    list = townBarks.filter((b) => b.town === `town-${ACT_HUB_SLUGS[index]}`);
  }
  return pick(list)?.line;
}

/** NPC reaction lines (content/npc-reactions.json, CB8 voice wiring). */
export interface NpcReaction {
  id: string;
  npc_kind: string;
  class: string | null;
  female: boolean | null;
  requires?: string;
  line: string;
}
let npcReactions: NpcReaction[] = [];
let reactionBossMission: Record<string, string> = {};
let reactionsLoaded = false;
/** Loads npc-reactions.json plus the boss->mission map its `boss_*_slain` requirements need. Optional. */
export async function loadNpcReactions(): Promise<void> {
  if (reactionsLoaded) return;
  reactionsLoaded = true;
  try {
    const base = import.meta.env.BASE_URL;
    const r = await fetch(`${base}data/content/npc-reactions.json`);
    if (r.ok) npcReactions = (await r.json()) as NpcReaction[];
  } catch {
    /* optional */
  }
  try {
    const base = import.meta.env.BASE_URL;
    const r = await fetch(`${base}data/content/bosses.json`);
    if (r.ok) {
      const bosses = (await r.json()) as Record<string, { mission?: string }>;
      for (const [key, b] of Object.entries(bosses)) if (b?.mission) reactionBossMission[key] = b.mission;
    }
  } catch {
    /* optional */
  }
}

function reactionRequirementMet(
  req: string | undefined,
  completed: readonly string[],
  flags: Readonly<Record<string, unknown>>,
  currentAct: number,
): boolean {
  if (!req) return true;
  const act = /^act_(\d)_started$/.exec(req);
  if (act) return currentAct >= Number(act[1]);
  const miss = /^(m\d\d)_completed$/.exec(req);
  if (miss) return completed.some((c) => c === miss[1] || c.startsWith(`${miss[1]}-`));
  const boss = /^boss_(.+)_slain$/.exec(req);
  if (boss) {
    const mission = reactionBossMission[boss[1]];
    return mission ? completed.some((c) => c === mission || c.startsWith(`${mission.split('-')[0]}-`)) : false;
  }
  if (req.startsWith('flag_')) return flags[req.slice(5)] === true || flags[req] === true;
  return false;
}

/** First npc-reactions.json line matching the NPC kind, hero class/gender and its requirement. */
export function findNpcReaction(
  kindCandidates: readonly string[],
  heroClass: string,
  heroFemale: boolean,
  completed: readonly string[],
  flags: Readonly<Record<string, unknown>>,
  currentAct: number,
): NpcReaction | undefined {
  return npcReactions.find(
    (r) =>
      kindCandidates.includes(r.npc_kind) &&
      (r.class == null || r.class === heroClass) &&
      (r.female == null || r.female === heroFemale) &&
      reactionRequirementMet(r.requires, completed, flags, currentAct),
  );
}

/** Help pages and credits lines (content/help-pages.json, content/credits-and-menu.json). */
export interface HelpPage {
  id: string;
  title: string;
  body: string;
  /** Kokoro field-lesson clip resolved from the same text (B.5 tutorial hints). */
  voiceClip?: string;
}
let helpPages: HelpPage[] = [];
let creditLines: { key: string; text: string }[] = [];
export const getHelpPages = (): HelpPage[] => helpPages;
export const getCreditLines = (): { key: string; text: string }[] => creditLines;
export async function loadHelpAndCredits(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  try {
    const r = await fetch(`${base}data/content/help-pages.json`);
    if (r.ok) helpPages = await r.json();
  } catch {
    /* optional */
  }
  try {
    const r = await fetch(`${base}data/content/tutorial.json`);
    if (r.ok) {
      const steps = (await r.json()) as {
        step: number;
        title: string;
        text: string;
      }[];
      helpPages = helpPages.concat(
        steps.map((s) => ({
          id: `tutorial-${s.step}`,
          title: `Field Lesson ${s.step}: ${s.title}`,
          body: s.text,
          voiceClip: resolveDialogueVoiceClip('Tutorial', `${s.title}. ${s.text}`) ?? undefined,
        })),
      );
    }
  } catch {
    /* optional */
  }
  try {
    const r = await fetch(`${base}data/content/credits-and-menu.json`);
    if (r.ok)
      creditLines = ((await r.json()) as { key: string; text: string }[]).filter((e) => e.key.startsWith('credits.'));
  } catch {
    /* optional */
  }
}

/** Two-line mission hints (content/objective-hints-2.json), keyed by mission id. */
export async function loadMissionHints(mission: string): Promise<string[]> {
  try {
    const base = import.meta.env.BASE_URL;
    const camp = await fetchCampaignData();
    const id = resolveNode(camp.nodes, mission)?.id;
    const r = await fetch(`${base}data/content/objective-hints-2.json`);
    if (id && r.ok) return ((await r.json()) as Record<string, string[]>)[id] ?? [];
  } catch {
    /* optional */
  }
  return [];
}

/** The mXX key of a campaign node id or map name from campaign.json. */
export async function missionKey(mission: string): Promise<string | null> {
  try {
    const camp = await fetchCampaignData();
    return resolveNode(camp.nodes, mission)?.id.split('-')[0] ?? null;
  } catch {
    return null;
  }
}

/** In-mission radio line (content/mission-radio.json) for a campaign node id or map name and kind (start|mid|danger|win|lose). */
export async function missionRadio(
  mission: string,
  kind:
    | 'start'
    | 'mid'
    | 'danger'
    | 'win'
    | 'lose'
    | 'reinforce'
    | 'low_hp'
    | 'half_cleared'
    | 'boss_spawn'
    | 'boss_low'
    | 'victory_flavour',
): Promise<string | null> {
  try {
    const base = import.meta.env.BASE_URL;
    const camp = await fetchCampaignData();
    const key = resolveNode(camp.nodes, mission)?.id.split('-')[0];
    const extra = ['reinforce', 'low_hp', 'half_cleared', 'boss_spawn', 'boss_low', 'victory_flavour'].includes(kind);
    const r = await fetch(`${base}data/content/${extra ? 'mission-radio-extra' : 'mission-radio'}.json`);
    if (key && r.ok && extra)
      return (
        ((await r.json()) as { radio_extra: Record<string, string>[] }).radio_extra.find((x) => x.mission === key)?.[
          kind
        ] ?? null
      );
    if (key && r.ok)
      return ((await r.json()) as Record<string, string>[]).find((x) => x.mission === key)?.[kind] ?? null;
  } catch {
    /* optional */
  }
  return null;
}

interface MercLine {
  act: number;
  name: string;
  hire_line: string;
  id?: string;
  class_hint?: string;
}
let mercLines: MercLine[] = [];
let mercAct = 1;
/** Act whose content mercenaries the tavern shows (set when a mission starts). */
export function setMercAct(act: number): void {
  mercAct = act;
}
/** Content mercenary (id for the portrait file and display name) shown for a hired-unit id, same pick as mercHireLine. */
/** Phase 3: the 24 drafted mercenary names/classes (paket12-162 §1, paket13-044) decorate the existing hire records by id; ids and saves stay untouched. */
export function mercContent(
  unit: number,
  kindHint?: 'warrior' | 'archer' | 'mage',
): { id: string; name: string; className?: string } | null {
  const actPool = mercLines.filter((m) => m.act === mercAct && m.id);
  const typedPool = kindHint
    ? actPool.filter((m) =>
        kindHint === 'mage' ? m.class_hint === 'mage' || m.class_hint === 'necromancer' : m.class_hint === kindHint,
      )
    : actPool;
  const pool = typedPool.length ? typedPool : actPool;
  const m = pool.length ? pool[unit % pool.length] : null;
  if (!m) return null;
  const p12 = paket12MercByMercId(m.id);
  return { id: m.id!, name: p12?.name ?? m.name, ...(p12 ? { className: p12.className } : {}) };
}
/** Loads hire lines of the content mercenaries (Gemini mercenaries.json); optional. */
export async function loadMercLines(): Promise<void> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/mercenaries.json`);
    if (r.ok) mercLines = ((await r.json()) as MercLine[]).filter((m) => m.hire_line);
  } catch {
    /* optional */
  }
}
/** A hire line for the given act, picked by unit id so it stays stable per mercenary. */
export function mercHireLine(act: number, unit: number): string | null {
  const pool = mercLines.filter((m) => m.act === act);
  const m = pool.length ? pool[unit % pool.length] : null;
  if (!m) return null;
  const p12 = paket12MercByMercId(m.id);
  return `${p12?.name ?? m.name}: "${m.hire_line}"`;
}

interface Region {
  act: number;
  enter_line: string;
}
/** Region entry line for a mission (Gemini region-flavor.json); regions of the act are cycled by the mission's index. */
export async function regionEnterLine(act: number, index: number): Promise<string | null> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/content/region-flavor.json`);
    if (!r.ok) return null;
    const pool = ((await r.json()) as Region[]).filter((x) => x.act === act && x.enter_line);
    return pool.length ? pool[index % pool.length].enter_line : null;
  } catch {
    return null;
  }
}
let promoLines: string[] = [];
let banterLines: Record<string, string[]> = {};
/** Loads promotion-lines.json and class-banter.json (optional flavour). */
export async function loadHeroFlavor(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  try {
    promoLines = await (await fetch(`${base}data/content/promotion-lines.json`)).json();
  } catch {
    /* optional */
  }
  try {
    banterLines = await (await fetch(`${base}data/content/class-banter.json`)).json();
  } catch {
    /* optional */
  }
}
export const promotionLine = (level: number): string | null =>
  promoLines.length && level % 5 === 0 ? promoLines[(level / 5 - 1) % promoLines.length] : null;
export const classBanter = (cls: string, salt: number): string | null => {
  const l = banterLines[cls];
  return l?.length ? l[salt % l.length] : null;
};

interface MercBark {
  merc: string;
  [k: string]: string | string[];
}
let mercBarks: MercBark[] = [];
let mercActs: Record<string, number> = {};
let bossExtra: Record<
  string,
  {
    hero_down: string;
    big_hit: string;
    enrage: string;
    hero_after: Record<string, string>;
  }
> = {};
let bossOfMission: Record<string, string> = {};
/** Loads merc-barks.json, boss-extra.json and the roster→boss map (all optional flavour). */
export async function loadBarkContent(): Promise<void> {
  const base = import.meta.env.BASE_URL;
  const get = async (f: string) => {
    try {
      const r = await fetch(`${base}data/content/${f}.json`);
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  };
  const [mb, be, ro, ml] = await Promise.all([
    get('merc-barks'),
    get('boss-extra'),
    get('mission-rosters'),
    get('mercenaries'),
  ]);
  mercBarks = mb?.merc_barks ?? [];
  for (const m of (ml ?? []) as { id: string; act: number }[]) mercActs[m.id] = m.act;
  for (const b of be?.boss_extra ?? []) bossExtra[b.boss] = b;
  for (const r of ro?.mission_rosters ?? []) if (r.boss) bossOfMission[r.mission] = r.boss;
}
/** A mercenary bark of the given kind for an act, stable per seed. Null when none. */
export function mercBark(kind: string, act: number, seed: number): string | null {
  const pool = mercBarks.filter((m) => mercActs[m.merc] === act);
  const m = pool.length ? pool[seed % pool.length] : null;
  const arr = m?.[kind];
  return Array.isArray(arr) && arr.length ? arr[(seed >> 3) % arr.length] : null;
}
/** Boss line for a mission: hero_down / big_hit / enrage, or hero_after for the given class. Null if the mission has no boss. */
export async function bossLine(
  mission: string,
  kind: 'hero_down' | 'big_hit' | 'enrage' | 'hero_after',
  cls = '',
): Promise<string | null> {
  const b = bossExtra[bossOfMission[(await missionKey(mission)) ?? ''] ?? ''];
  if (!b) return null;
  return kind === 'hero_after' ? (b.hero_after[cls] ?? null) : (b[kind] ?? null);
}
