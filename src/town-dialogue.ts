// Data-driven town dialogue view model: npc-dialogues.json nodes, choice links and quest hooks.
// Pure: the only side effects are the hook callbacks, so the town UI and tests share one runtime.

import {
  pickGreetingNode,
  pickQuestNode,
  type DialogueChoice,
  type DialogueNode,
  type QuestDialogueState,
} from "./dialogue";

export type DialogueFlags = Readonly<
  Record<string, boolean | string | number | undefined>
>;

export interface TownDialogueNpc {
  id: string;
  name: string;
  rank: string;
}

export interface TownDialogueChoiceView {
  /** Position in the node's original choices array; the adapter expects this index. */
  index: number;
  label: string;
  next: string | null;
  setsFlag?: string;
}

export interface TownDialogueNodeView {
  id: string;
  node: string;
  text: string;
  quest: boolean;
  choices: TownDialogueChoiceView[];
}

export interface TownDialogueSpeakerView {
  npcId: string;
  name: string;
  rank: string;
  greeting: TownDialogueNodeView;
  /** The before/during/after quest node for this NPC, when the data has one. */
  quest: TownDialogueNodeView | null;
}

export interface BuildTownDialogueInput {
  npcs: readonly TownDialogueNpc[];
  nodes: readonly DialogueNode[];
  reputation: number;
  flags?: DialogueFlags;
  /** Resolve a quest's dialogue state (before/during/after); default is before. */
  questState?: (questId: string) => QuestDialogueState;
}

const questNode = (node: DialogueNode): boolean =>
  node.node.startsWith("quest_");

const flagOn = (flags: DialogueFlags, id: string | undefined): boolean =>
  !id || Boolean(flags[id]);

/** A node rendered for the modal; hidden choices are those whose requires_flag is not set. */
export function dialogueNodeView(
  node: DialogueNode,
  flags: DialogueFlags = {},
): TownDialogueNodeView {
  const choices: TownDialogueChoiceView[] = [];
  node.choices?.forEach((choice, index) => {
    if (!flagOn(flags, choice.requires_flag)) return;
    choices.push({
      index,
      label: choice.label,
      next: choice.next === "end" ? null : choice.next,
      setsFlag: choice.sets_flag,
    });
  });
  return {
    id: node.id,
    node: node.node,
    text: node.text,
    quest: questNode(node),
    choices,
  };
}

/** Data speakers for a town context; NPCs without a node tree are omitted so callers can fall back. */
export function buildTownDialogue(
  input: BuildTownDialogueInput,
): TownDialogueSpeakerView[] {
  const out: TownDialogueSpeakerView[] = [];
  for (const npc of input.npcs) {
    const npcNodes = input.nodes.filter((n) => n.npc === npc.id);
    if (npcNodes.length === 0) continue;
    const greeting = pickGreetingNode(npcNodes, npc.id, input.reputation);
    if (!greeting) continue;

    const questIds = [
      ...new Set(
        npcNodes
          .map((n) => n.quest_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    let quest: DialogueNode | null = null;
    for (const questId of questIds) {
      const state = input.questState?.(questId) ?? "before";
      quest =
        pickQuestNode(npcNodes, npc.id, questId, state) ??
        pickQuestNode(npcNodes, npc.id, questId, "before");
      if (quest) break;
    }

    out.push({
      npcId: npc.id,
      name: npc.name,
      rank: npc.rank,
      greeting: dialogueNodeView(greeting, input.flags),
      quest: quest ? dialogueNodeView(quest, input.flags) : null,
    });
  }
  return out;
}

/** Resolve a choice's next node, or null when the conversation ends or the link is broken. */
export function resolveDialogueNext(
  nodes: readonly DialogueNode[],
  choice: TownDialogueChoiceView,
  flags: DialogueFlags = {},
): TownDialogueNodeView | null {
  if (!choice.next) return null;
  const next = nodes.find((n) => n.id === choice.next);
  return next ? dialogueNodeView(next, flags) : null;
}

export interface DialogueChoiceHooks {
  /** Existing adapter hook for dialogue_choice quest steps. */
  onDialogueChoice?: (npcId: string, choiceIndex: number) => void;
  /** Existing adapter hook used to take/turn in a quest from a quest_* node. */
  onQuestTalk?: (npcId: string) => void;
  /** Persists a choice's sets_flag in the campaign flag registry. */
  onSetFlag?: (flag: string) => void;
}

export interface ApplyDialogueChoiceInput {
  nodes: readonly DialogueNode[];
  npcId: string;
  current: TownDialogueNodeView;
  /** Index into `current.choices` (the visible list), not the raw node choices. */
  choiceIndex: number;
  hooks?: DialogueChoiceHooks;
}

/**
 * Plays one choice: records the flag, calls the quest adapter exactly as the old
 * hardcoded UI did, and returns the linked node (null = the conversation ends).
 */
export function applyDialogueChoice(
  input: ApplyDialogueChoiceInput,
): TownDialogueNodeView | null {
  const choice = input.current.choices[input.choiceIndex];
  if (!choice) return null;
  if (choice.setsFlag) input.hooks?.onSetFlag?.(choice.setsFlag);
  input.hooks?.onDialogueChoice?.(input.npcId, choice.index);
  if (input.current.quest) input.hooks?.onQuestTalk?.(input.npcId);
  return resolveDialogueNext(input.nodes, choice);
}

/** All nodes reachable from the roots the UI exposes (entry, greeting fallback and quest nodes). */
export function reachableDialogueNodeIds(
  nodes: readonly DialogueNode[],
): Set<string> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const roots = nodes.filter(
    (n) =>
      n.node.startsWith("entry_") ||
      n.node.startsWith("greeting") ||
      questNode(n),
  );
  const seen = new Set<string>();
  const queue = [...roots];
  while (queue.length > 0) {
    const node = queue.pop()!;
    if (seen.has(node.id)) continue;
    seen.add(node.id);
    for (const choice of node.choices ?? []) {
      if (choice.next === "end") continue;
      const next = byId.get(choice.next);
      if (next) queue.push(next);
    }
  }
  return seen;
}

/** Unresolved choice links, for the content walk test. */
export function danglingDialogueLinks(
  nodes: readonly DialogueNode[],
): string[] {
  const ids = new Set(nodes.map((n) => n.id));
  const out: string[] = [];
  for (const node of nodes) {
    for (const choice of node.choices ?? []) {
      if (choice.next !== "end" && !ids.has(choice.next))
        out.push(`${node.id} -> ${choice.next}`);
    }
  }
  return out;
}

export type { DialogueChoice };
