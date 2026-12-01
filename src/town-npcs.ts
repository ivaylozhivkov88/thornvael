// Data-driven town NPC lookup (plan-14 item 12.1, data side): which NPC stands behind each town building.
// townui.ts can call townRoleNpc(hubId, role) instead of hard-coding one smith.
import npcsRaw from '../public/data/content/npcs.json';

export interface TownNpc { id: string; name: string; town: string; role: string; greeting?: string; lines?: string[]; look?: string; quirk?: string }

const NPCS = npcsRaw as unknown as TownNpc[];

/** Building roles in sim/town.ts order: 0 Tavern, 1 Shop, 2 School. Earlier entries win. */
const PREFERRED: readonly (readonly string[])[] = [
  ['innkeeper', 'captain', 'child', 'priest', 'ferryman'],
  ['smith', 'fence', 'alchemist', 'captain'],
  ['mage', 'scholar', 'priest', 'alchemist', 'reeve'],
];

export const townNpcsFor = (townId: string): TownNpc[] => NPCS.filter((n) => n.town === townId);

export function townRoleNpc(townId: string, role: number): TownNpc | undefined {
  const list = townNpcsFor(townId);
  for (const r of PREFERRED[role] ?? []) {
    const hit = list.find((n) => n.role === r);
    if (hit) return hit;
  }
  return list[0];
}

/** Voice-clip key stem for an NPC, e.g. npc-hobb-smith -> npc.hobb_smith (append .greet.1 etc.). */
export const npcVoiceStem = (id: string): string => id.replace(/^npc-/, 'npc.').replace(/-/g, '_');

/** Maps a sim town display name (e.g. "Thornwick Market") to a campaign town id; same matching rules as townBark. */
export function townIdForName(name: string): string | undefined {
  const key = name.toLowerCase();
  for (const slug of ['thornwick', 'redmarsh', 'oakhaven', 'ironcamp']) if (key.includes(slug)) return `town-${slug}`;
  if (key.includes('highcrest') || key.includes('citadel')) return 'town-ironcamp';
  return undefined;
}

/** Everything townui needs for a building's NPC; every field degrades to undefined/empty when data is missing. */
export function townNpcGreeting(townName: string, role: number, variant: number): { npc?: TownNpc; line?: string; voiceKey?: string } {
  const id = townIdForName(townName);
  const npc = id ? townRoleNpc(id, role) : undefined;
  if (!npc) return {};
  const line = npc.greeting?.trim() || npc.lines?.[variant % (npc.lines?.length || 1)]?.trim() || undefined;
  return { npc, line, voiceKey: `${npcVoiceStem(npc.id)}.greet.${variant + 1}` };
}
