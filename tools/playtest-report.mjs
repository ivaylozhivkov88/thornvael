#!/usr/bin/env node
/**
 * Act I playtest report generator.
 *
 *   node tools/playtest-report.mjs .planning/playtest/events.json [--out DIR]
 *
 * Writes `journal.md`, `timeline.md` and `summary.json` next to the events file
 * (or in `--out`). No dependencies: the scribe can run it while the player is
 * still in the browser, and an empty/tiny export still produces valid files.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const MAJOR = new Set([
  'session_start',
  'zone_enter',
  'zone_clear',
  'town_enter',
  'town_leave',
  'talk',
  'quest_offer',
  'quest_accept',
  'quest_step',
  'quest_complete',
  'hero_down',
  'level_up',
  'boss_start',
  'boss_end',
  'act_transition',
  'stuck',
]);

const POTION_RE = /draught|potion|отвар/i;

function parseArgs(argv) {
  const out = { file: null, outDir: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') out.outDir = argv[++i] ?? null;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else if (!out.file) out.file = arg;
  }
  return out;
}

function readEvents(file) {
  if (!file || !existsSync(file)) return [];
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.events) ? parsed.events : [];
    return list
      .filter((e) => e && typeof e === 'object' && typeof e.kind === 'string' && Number.isFinite(e.t))
      .map((e) => ({ ...e, t: Number(e.t) }))
      .sort((a, b) => a.t - b.t);
  } catch (err) {
    console.warn(`Could not read events: ${err.message}`);
    return [];
  }
}

function clock(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function minute(ms) {
  return (Math.max(0, ms) / 60000).toFixed(1);
}

function zoneOf(event, fallback) {
  if (event.kind === 'zone_enter' && event.detail) return event.detail;
  return event.zone || fallback || '—';
}

function describeEvent(event, zone) {
  const detail = event.detail ?? '';
  switch (event.kind) {
    case 'session_start':
      return `Сесия започва: ${detail || 'неизвестен герой'}`;
    case 'zone_enter':
      return `Влизане в зона ${zone}`;
    case 'zone_clear':
      return `Зоната е изчистена: ${detail || zone}`;
    case 'town_enter':
      return `Връщане в града (${zone})`;
    case 'town_leave':
      return `Излизане от града (${zone})`;
    case 'talk':
      return `Разговор с ${detail || event.npc || 'NPC'}`;
    case 'quest_offer':
      return `Куест предложен: ${detail || event.quest || '?'}`;
    case 'quest_accept':
      return `Куест приет: ${detail || event.quest || '?'}`;
    case 'quest_step':
      return `Куест стъпка: ${detail || event.step || event.quest || '?'}`;
    case 'quest_complete':
      return `Куест завършен: ${event.quest || detail || '?'}`;
    case 'hero_down':
      return `Смърт на героя в ${zone}`;
    case 'level_up':
      return `Ниво ${event.value ?? '?'} достигнато`;
    case 'boss_start':
      return `Бос започва: ${detail || 'неизвестен'}`;
    case 'boss_end':
      return `Бос край: ${detail || 'неизвестен'}`;
    case 'act_transition':
      return `Край на Акт I / преход (${detail || zone})`;
    case 'shop_open':
      return `Магазин отворен (${zone})`;
    case 'stuck':
      return `Застой: ${detail || 'няма прогрес'}`;
    default:
      return `${event.kind}${detail ? `: ${detail}` : ''}`;
  }
}

function eventResult(event) {
  switch (event.kind) {
    case 'kill':
      return event.family ? `убит ${event.family}` : 'убит';
    case 'loot':
      return `плячка ${event.detail ?? ''}`.trim();
    case 'gold':
      return `${event.value > 0 ? '+' : ''}${event.value ?? 0} злато`;
    case 'xp':
      return `+${event.value ?? 0} XP`;
    case 'level_up':
      return `ниво ${event.value ?? '?'}`;
    case 'quest_step':
    case 'quest_complete':
      return event.quest ?? event.detail ?? '';
    case 'hero_down':
      return 'смърт';
    case 'act_transition':
      return 'Акт I завършен';
    default:
      return event.detail ?? '';
  }
}

function eventCost(event) {
  if (event.kind === 'gold' && Number(event.value) < 0) return `${event.value} злато`;
  if (event.kind === 'hero_down') return 'цялото HP';
  if (event.kind === 'stuck') return 'загубено време';
  return '';
}

function buildAggregates(events) {
  const first = (predicate) => {
    const found = events.find(predicate);
    return found ? found.t : null;
  };

  const sessionStart = first((e) => e.kind === 'session_start');
  const lastT = events.length ? events[events.length - 1].t : 0;
  const durationMs = Math.max(0, lastT - (sessionStart ?? (events[0]?.t ?? 0)));

  const towns = [];
  let townOpenAt = null;
  let townTotal = 0;
  for (const e of events) {
    if (e.kind === 'town_enter') {
      if (townOpenAt === null) townOpenAt = e.t;
      towns.push(e);
    } else if (e.kind === 'town_leave' && townOpenAt !== null) {
      townTotal += Math.max(0, e.t - townOpenAt);
      townOpenAt = null;
    }
  }
  if (townOpenAt !== null) townTotal += Math.max(0, lastT - townOpenAt);

  const townEnterEvents = towns.filter((e, i) => !(i === 0 && e.t <= (sessionStart ?? 0) + 10_000));
  const firstTownReturn = townEnterEvents.length ? townEnterEvents[0].t : null;

  const kills = events.filter((e) => e.kind === 'kill');
  const killsByFamily = {};
  for (const k of kills) {
    const family = k.family || 'unknown';
    killsByFamily[family] = (killsByFamily[family] ?? 0) + 1;
  }

  let earned = 0;
  let spent = 0;
  const bySource = {};
  let source = 'other';
  let balance = null;
  for (const e of events) {
    if (['kill', 'loot', 'quest_step', 'quest_complete', 'zone_clear', 'boss_end'].includes(e.kind)) {
      source = e.kind;
    }
    if (e.kind === 'shop_open' || e.kind === 'equip' || e.kind === 'loot') {
      if (e.kind === 'equip' || e.kind === 'loot') source = 'equipment';
    }
    if (e.kind === 'gold' && Number.isFinite(e.value)) {
      const delta = Number(e.value);
      if (!bySource[source]) bySource[source] = { earned: 0, spent: 0 };
      if (delta >= 0) {
        earned += delta;
        bySource[source].earned += delta;
      } else {
        spent += -delta;
        bySource[source].spent += -delta;
      }
      const m = /balance=(-?\d+)/.exec(String(e.detail ?? ''));
      if (m) balance = Number(m[1]);
    }
  }

  const zonesVisited = [
    ...new Set(events.filter((e) => e.kind === 'zone_enter').map((e) => e.detail || e.zone || '?')),
  ];
  const questOffers = events.filter((e) => e.kind === 'quest_offer').length;
  const questSteps = events.filter((e) => e.kind === 'quest_step').length;
  const questsCompleted = events.filter((e) => e.kind === 'quest_complete').length;
  const levelUps = events.filter((e) => e.kind === 'level_up');
  const firstLevel = (level) => {
    const found = levelUps.find((e) => Number(e.value) >= level);
    return found ? found.t : null;
  };
  const deaths = events.filter((e) => e.kind === 'hero_down').length;
  const potions = events.filter((e) => e.kind === 'loot' || e.kind === 'equip').filter((e) => POTION_RE.test(String(e.detail ?? ''))).length;
  const bossFights = events.filter((e) => e.kind === 'boss_start').length;
  const stuck = events.filter((e) => e.kind === 'stuck').length;
  const actEnd = first((e) => e.kind === 'act_transition' && Number(e.value ?? 1) === 1);

  return {
    events: events.length,
    sessionStart,
    durationMs,
    minutes: Number(minute(durationMs)),
    kills: { total: kills.length, byFamily: killsByFamily },
    zonesVisited,
    quests: { offers: questOffers, steps: questSteps, completed: questsCompleted },
    deaths,
    levelUps: levelUps.length,
    gold: { earned, spent, net: earned - spent, remaining: balance, bySource },
    potions,
    bossFights,
    stuck,
    timeInTownMs: townTotal,
    timeInFieldMs: Math.max(0, durationMs - townTotal),
    tempo: {
      firstQuestMin: first((e) => e.kind === 'quest_offer' || e.kind === 'quest_accept' || e.kind === 'quest_step'),
      firstTownReturnMin: firstTownReturn,
      firstLevel2Min: firstLevel(2),
      firstLevel3Min: firstLevel(3),
      firstLevel5Min: firstLevel(5),
      firstBossMin: first((e) => e.kind === 'boss_start'),
      actOneEndMin: actEnd,
    },
  };
}

function tempoLine(label, ms) {
  return `- ${label}: ${ms === null ? '—' : `${minute(ms)} мин`}`;
}

function buildJournal(events) {
  const lines = ['# Дневник на playtest — Акт I', ''];
  if (events.length === 0) {
    lines.push('_Няма данни за играта._');
    return lines.join('\n') + '\n';
  }
  let zone = '—';
  let pending = null;
  const flush = () => {
    if (!pending) return;
    const parts = [];
    if (pending.moves) parts.push(`${pending.moves} смени на позиция`);
    if (pending.killsTotal > 0) {
      const families = Object.entries(pending.kills)
        .map(([family, n]) => `${n} ${family}`)
        .join(', ');
      parts.push(`${pending.killsTotal} убийства (${families})`);
    }
    if (pending.gold) parts.push(`${pending.gold > 0 ? '+' : ''}${pending.gold} злато`);
    if (pending.xp) parts.push(`+${pending.xp} XP`);
    if (pending.loot.length) parts.push(`плячка: ${pending.loot.join(', ')}`);
    if (pending.stuck) parts.push(`${pending.stuck} застоя`);
    if (parts.length) lines.push(`[${clock(pending.start)}] ${zone}: ${parts.join('; ')}`);
    pending = null;
  };
  const add = (e) => {
    flush();
    lines.push(`[${clock(e.t)}] ${describeEvent(e, zone)}`);
  };
  for (const e of events) {
    zone = zoneOf(e, zone);
    if (MAJOR.has(e.kind)) {
      add(e);
      continue;
    }
    if (!pending) pending = { start: e.t, kills: {}, killsTotal: 0, gold: 0, xp: 0, loot: [], moves: 0, stuck: 0 };
    if (e.kind === 'kill') {
      const family = e.family || 'unknown';
      pending.kills[family] = (pending.kills[family] ?? 0) + 1;
      pending.killsTotal++;
    } else if (e.kind === 'gold') pending.gold += Number(e.value ?? 0);
    else if (e.kind === 'xp') pending.xp += Number(e.value ?? 0);
    else if (e.kind === 'loot') pending.loot.push(e.detail ?? 'предмет');
    else if (e.kind === 'move') pending.moves++;
    else if (e.kind === 'stuck') pending.stuck++;
    if (e.t - pending.start >= 20_000) flush();
  }
  flush();
  return lines.join('\n') + '\n';
}

function buildTimeline(events, agg) {
  const lines = ['# Таймлайн — Акт I', '', '| t | минута | зона | събитие | резултат | цена |', '|---|---|---|---|---|---|'];
  let zone = '—';
  for (const e of events) {
    zone = zoneOf(e, zone);
    if (e.kind === 'move') continue;
    const cells = [
      `t=${e.t}`,
      minute(e.t),
      zone,
      e.kind,
      eventResult(e).replace(/\|/g, '/'),
      eventCost(e).replace(/\|/g, '/'),
    ];
    lines.push(`| ${cells.join(' | ')} |`);
  }
  lines.push('', '## Темпо', '');
  lines.push(tempoLine('До първи куест', agg.tempo.firstQuestMin));
  lines.push(tempoLine('До първо връщане в града', agg.tempo.firstTownReturnMin));
  lines.push(tempoLine('До L2', agg.tempo.firstLevel2Min));
  lines.push(tempoLine('До L3', agg.tempo.firstLevel3Min));
  lines.push(tempoLine('До L5', agg.tempo.firstLevel5Min));
  lines.push(tempoLine('До първи бос', agg.tempo.firstBossMin));
  lines.push(tempoLine('До край на Акт I', agg.tempo.actOneEndMin));
  lines.push('', `Смърти: ${agg.deaths}`);
  lines.push(`В град: ${minute(agg.timeInTownMs)} мин · на полето: ${minute(agg.timeInFieldMs)} мин`);
  lines.push('', '## Икономика', '');
  lines.push(`- Злато спечелено: ${agg.gold.earned}`);
  lines.push(`- Злато похарчено: ${agg.gold.spent}`);
  lines.push(`- Нетно: ${agg.gold.net > 0 ? '+' : ''}${agg.gold.net}`);
  lines.push(`- Остатък: ${agg.gold.remaining ?? '—'}`);
  for (const [source, sums] of Object.entries(agg.gold.bySource)) {
    if (sums.earned === 0 && sums.spent === 0) continue;
    lines.push(`  - ${source}: +${sums.earned} / -${sums.spent}`);
  }
  lines.push(`- Отвари, намерени/екипирани: ${agg.potions}`);
  return lines.join('\n') + '\n';
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node tools/playtest-report.mjs <events.json> [--out DIR]');
    return;
  }
  const file = args.file ? resolve(args.file) : resolve('.planning/playtest/events.json');
  const outDir = args.outDir ? resolve(args.outDir) : dirname(file);
  const events = readEvents(file);
  if (!args.file) console.warn('No events file given; using .planning/playtest/events.json');
  if (!existsSync(file)) console.warn(`Events file not found: ${file} — writing empty reports.`);
  mkdirSync(outDir, { recursive: true });

  const agg = buildAggregates(events);
  const summary = {
    generatedAt: new Date().toISOString(),
    source: file,
    ...agg,
    tempoMinutes: Object.fromEntries(
      Object.entries(agg.tempo).map(([key, ms]) => [key, ms === null ? null : Number(minute(ms))]),
    ),
    counts: {
      events: events.length,
      kills: agg.kills.total,
      questsCompleted: agg.quests.completed,
      deaths: agg.deaths,
      levelUps: agg.levelUps,
      stuck: agg.stuck,
    },
  };

  const journalPath = join(outDir, 'journal.md');
  const timelinePath = join(outDir, 'timeline.md');
  const summaryPath = join(outDir, 'summary.json');
  writeFileSync(journalPath, buildJournal(events), 'utf8');
  writeFileSync(timelinePath, buildTimeline(events, agg), 'utf8');
  writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

  console.log(`Read ${events.length} events from ${file}`);
  console.log(`Wrote ${journalPath}`);
  console.log(`Wrote ${timelinePath}`);
  console.log(`Wrote ${summaryPath}`);
  console.log(
    `Summary: ${agg.minutes} min, ${agg.kills.total} kills, ${agg.quests.completed} quests, ${agg.deaths} deaths, ${agg.stuck} stuck`,
  );
}

main();
