import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dialogueFor, pickGreetingNode, pickIdleBark, pickQuestNode, type DialogueNode, type TownBark } from '../src/dialogue';
import { applyDialogueChoice, buildTownDialogue, dialogueNodeView } from '../src/town-dialogue';

/**
 * Q12 slice 4: drive the real dialogue runtime (dialogue.ts + town-dialogue.ts,
 * the view-model townui.ts renders) for EVERY speaker in npc-dialogues.json:
 * greeting picks at all reputation tiers, quest-node picks in all three states,
 * a full choice walk from the UI roots with every flag satisfied, choices played
 * through applyDialogueChoice (hooks fire), interrupt + re-talk purity, idle
 * barks, and a placeholder/broken-tag scan over all spoken text.
 */

const CONTENT = resolve(__dirname, '..', 'public/data/content');
const load = (f: string): unknown => JSON.parse(readFileSync(resolve(CONTENT, f), 'utf8'));
const asArray = (j: unknown): Array<Record<string, unknown>> => {
  if (Array.isArray(j)) return j as Array<Record<string, unknown>>;
  const arr = Object.values(j as Record<string, unknown>).find(Array.isArray);
  return (arr ?? []) as Array<Record<string, unknown>>;
};

const NODES = load('npc-dialogues.json') as unknown as DialogueNode[];
const BARKS = load('town-barks.json') as unknown as TownBark[];
const SPEAKERS = [...new Set(NODES.map((n) => n.npc))].sort();
const byId = new Map(NODES.map((n) => [n.id, n]));

const ALL_FLAGS: Record<string, boolean> = {};
for (const n of NODES) {
  for (const c of n.choices ?? []) {
    if (c.sets_flag) ALL_FLAGS[c.sets_flag] = true;
    if (c.requires_flag) ALL_FLAGS[c.requires_flag] = true;
  }
}

describe('Q12 slice 4: runtime pass over every dialogue speaker', () => {
  it('inventory: speakers and nodes', () => {
    expect(NODES.length).toBe(337);
    expect(SPEAKERS.length).toBe(36);
  });

  it('greeting pick resolves for every speaker at low/neutral/high reputation', () => {
    const failures: string[] = [];
    for (const npc of SPEAKERS) {
      for (const rep of [-10, 0, 25, 75]) {
        const pick = pickGreetingNode(NODES, npc, rep);
        if (!pick) failures.push(`${npc} rep=${rep}: null greeting`);
        else if (pick.npc !== npc) failures.push(`${npc} rep=${rep}: wrong npc ${pick.npc}`);
      }
      const bundle = dialogueFor(npc, { nodes: NODES, barks: BARKS, reputation: 75, questState: 'during', seed: 7 });
      if (!bundle.greeting) failures.push(`${npc}: dialogueFor greeting null`);
    }
    expect(failures).toEqual([]);
  });

  it('quest-node pick resolves in every state the data defines for that NPC', () => {
    const failures: string[] = [];
    let checked = 0;
    for (const npc of SPEAKERS) {
      for (const state of ['before', 'during', 'after'] as const) {
        const defined = NODES.some((n) => n.npc === npc && (n.node === `quest_${state}` || n.quest_state === state));
        if (!defined) continue;
        checked++;
        const pick = pickQuestNode(NODES, npc, null, state);
        if (!pick) failures.push(`${npc} ${state}: null quest node`);
        else if (pick.npc !== npc) failures.push(`${npc} ${state}: wrong npc ${pick.npc}`);
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('choice walk from UI roots visits every node, with all flags satisfied', () => {
    const failures: string[] = [];
    for (const npc of SPEAKERS) {
      const mine = NODES.filter((n) => n.npc === npc);
      const roots = mine.filter((n) => n.node.startsWith('entry_') || n.node.startsWith('greeting') || n.node.startsWith('quest_'));
      const seen = new Set<string>();
      const queue = roots.map((r) => dialogueNodeView(r, ALL_FLAGS));
      while (queue.length) {
        const view = queue.pop() as ReturnType<typeof dialogueNodeView>;
        if (seen.has(view.id)) continue;
        seen.add(view.id);
        for (const choice of view.choices) {
          if (!choice.next) continue;
          const next = byId.get(choice.next);
          if (!next) {
            failures.push(`${view.id} -> ${choice.next} dangling`);
            continue;
          }
          queue.push(dialogueNodeView(next, ALL_FLAGS));
        }
      }
      for (const n of mine) if (!seen.has(n.id)) failures.push(`${npc}: node ${n.id} unreachable in walk`);
    }
    expect(failures).toEqual([]);
  });

  it('applyDialogueChoice plays every visible choice at least once (hooks fire, links resolve)', () => {
    const failures: string[] = [];
    let played = 0;
    for (const node of NODES) {
      const view = dialogueNodeView(node, ALL_FLAGS);
      for (let i = 0; i < view.choices.length; i++) {
        const flagsSet: string[] = [];
        const rawChoices: number[] = [];
        const next = applyDialogueChoice({
          nodes: NODES,
          npcId: node.npc,
          current: view,
          choiceIndex: i,
          hooks: {
            onSetFlag: (f) => flagsSet.push(f),
            onDialogueChoice: (_npc, idx) => rawChoices.push(idx),
          },
        });
        played++;
        const choice = view.choices[i];
        if (choice.next && !next) failures.push(`${node.id}[${i}] -> ${choice.next} unresolved`);
        if (choice.setsFlag && !flagsSet.includes(choice.setsFlag)) failures.push(`${node.id}[${i}] sets_flag hook missing`);
        if (rawChoices.length !== 1 || rawChoices[0] !== choice.index) failures.push(`${node.id}[${i}] dialogue_choice hook wrong`);
      }
    }
    expect(played).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('interrupt mid-conversation and re-talk: same greeting, node data untouched', () => {
    const failures: string[] = [];
    const before = JSON.stringify(NODES);
    for (const npc of SPEAKERS) {
      const input = {
        npcs: [{ id: npc, name: npc, rank: 'Citizen' }],
        nodes: NODES,
        reputation: 10,
        flags: ALL_FLAGS,
      };
      const first = buildTownDialogue(input);
      if (!first.length) {
        failures.push(`${npc}: buildTownDialogue empty`);
        continue;
      }
      // Walk one choice (interrupt), then re-talk from scratch.
      const view = first[0].greeting;
      if (view.choices.length) {
        applyDialogueChoice({ nodes: NODES, npcId: npc, current: view, choiceIndex: 0, hooks: {} });
      }
      const again = buildTownDialogue(input);
      if (again[0]?.greeting.id !== view.id) failures.push(`${npc}: re-talk greeting changed`);
    }
    if (JSON.stringify(NODES) !== before) failures.push('node data mutated by walks');
    expect(failures).toEqual([]);
  });

  it('idle barks resolve deterministically for every bark town', () => {
    const towns = [...new Set(BARKS.map((b) => b.town))];
    const failures: string[] = [];
    for (const town of towns) {
      for (let seed = 1; seed <= 20; seed++) {
        const a = pickIdleBark(BARKS, town, seed);
        const b = pickIdleBark(BARKS, town, seed);
        if (!a) failures.push(`${town} seed=${seed}: null bark`);
        else if (a !== b) failures.push(`${town} seed=${seed}: nondeterministic`);
        else if (!a.line.trim()) failures.push(`${town} seed=${seed}: empty bark`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('no placeholder or broken-tag debris in any spoken text (dialogues, labels, barks, npc lines)', () => {
    const texts: Array<[string, string]> = [];
    for (const n of NODES) {
      texts.push([n.id, n.text]);
      for (const c of n.choices ?? []) texts.push([`${n.id} choice`, c.label]);
    }
    for (const b of BARKS) texts.push([`bark:${b.town}`, b.line]);
    for (const npc of asArray(load('npcs.json'))) {
      if (typeof npc.greeting === 'string') texts.push([`${npc.id as string} greeting`, npc.greeting]);
      for (const line of (npc.lines as string[] | undefined) ?? []) texts.push([`${npc.id as string} line`, line]);
    }
    const BAD = ['TODO', 'Lorem', '{{', '}}', '%s', 'undefined', '[object', '{player}', 'XXX', 'placeholder', '[[', ']]'];
    const failures: string[] = [];
    for (const [where, text] of texts) {
      if (!text?.trim()) failures.push(`${where}: empty text`);
      for (const pat of BAD) if (text.includes(pat)) failures.push(`${where}: contains "${pat}"`);
      // Unbalanced bracket debris like "[sic" leftovers would show as odd bracket counts on short lines; keep to explicit patterns only.
    }
    expect(texts.length).toBeGreaterThan(1000);
    expect(failures).toEqual([]);
  });
});
