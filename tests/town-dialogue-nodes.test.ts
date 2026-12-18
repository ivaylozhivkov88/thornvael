import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { SteppedQuestAdapter } from "../src/sidequests-adapter";
import type { SteppedQuestDef } from "../src/sidequests";
import type { DialogueNode } from "../src/dialogue";
import {
  applyDialogueChoice,
  buildTownDialogue,
  danglingDialogueLinks,
  dialogueNodeView,
  reachableDialogueNodeIds,
} from "../src/town-dialogue";

const CONTENT = resolve(__dirname, "..", "public", "data", "content");
const nodes = JSON.parse(
  readFileSync(resolve(CONTENT, "npc-dialogues.json"), "utf8"),
) as DialogueNode[];

const GARRICK = {
  id: "npc-garrick-captain",
  name: "Sergeant-at-Arms Garrick",
  rank: "Sergeant-at-Arms",
};
const garrickNodes = nodes.filter((n) => n.npc === GARRICK.id);

describe("C-12 npc-dialogues.json in the town dialogue UI", () => {
  it("renders Garrick from the data tree, not the old hardcoded lore text", () => {
    const speakers = buildTownDialogue({
      npcs: [GARRICK],
      nodes,
      reputation: 0,
      questState: () => "before",
    });
    expect(speakers).toHaveLength(1);
    const view = speakers[0];
    expect(view.greeting.node).toBe("entry_act_1_2");
    const entry = garrickNodes.find((n) => n.id === view.greeting.id)!;
    expect(view.greeting.text).toBe(entry.text);
    expect(view.greeting.text).toContain(
      "Sergeant-at-Arms Garrick taps his splinted forearm",
    );
    expect(view.greeting.text).not.toContain("The river runs black with soot");
    expect(view.greeting.choices.length).toBe(3);
    expect(view.quest?.node).toBe("quest_before");
  });

  it("advances a picked choice to the linked node and ends cleanly on end", () => {
    const speaker = buildTownDialogue({
      npcs: [GARRICK],
      nodes,
      reputation: 0,
    })[0];
    const next = applyDialogueChoice({
      nodes,
      npcId: GARRICK.id,
      current: speaker.greeting,
      choiceIndex: 0,
    });
    expect(next?.id).toBe("dlg-garrick-supplies-talk");
    expect(next?.text).toBe(
      garrickNodes.find((n) => n.id === "dlg-garrick-supplies-talk")!.text,
    );

    const leaveIndex = speaker.greeting.choices.findIndex(
      (c) => c.next === null,
    );
    expect(leaveIndex).toBeGreaterThanOrEqual(0);
    const ended = applyDialogueChoice({
      nodes,
      npcId: GARRICK.id,
      current: speaker.greeting,
      choiceIndex: leaveIndex,
    });
    expect(ended).toBeNull();
  });

  it("records a choice flag and filters requires_flag choices", () => {
    const speaker = buildTownDialogue({
      npcs: [GARRICK],
      nodes,
      reputation: 0,
    })[0];
    const setFlag = vi.fn();
    const bribed = speaker.greeting.choices.find(
      (c) => c.setsFlag === "flag_garrick_bribed",
    );
    expect(bribed).toBeDefined();
    applyDialogueChoice({
      nodes,
      npcId: GARRICK.id,
      current: speaker.greeting,
      choiceIndex: speaker.greeting.choices.indexOf(bribed!),
      hooks: { onSetFlag: setFlag },
    });
    expect(setFlag).toHaveBeenCalledWith("flag_garrick_bribed");

    const act3 = garrickNodes.find((n) => n.node === "entry_act_3")!;
    expect(dialogueNodeView(act3).choices).toHaveLength(2);
    expect(
      dialogueNodeView(act3, { flag_garrick_bribed: true }).choices,
    ).toHaveLength(3);
  });

  it("drives the existing quest adapter from a quest_* node", () => {
    const defs: SteppedQuestDef[] = [
      {
        id: "sq51-cellar-tally-books",
        giver: GARRICK.id,
        title: "The Cellar Tally Books",
        steps: [
          {
            id: "step-1",
            kind: "talk",
            target: GARRICK.id,
            trigger: { type: "talk_npc", ref: GARRICK.id },
            journal: "Take the audit.",
            next: null,
          },
        ],
      },
    ];
    const adapter = new SteppedQuestAdapter(defs);
    const speaker = buildTownDialogue({
      npcs: [GARRICK],
      nodes,
      reputation: 0,
      questState: () => "before",
    })[0];
    expect(speaker.quest?.quest).toBe(true);

    applyDialogueChoice({
      nodes,
      npcId: GARRICK.id,
      current: speaker.quest!,
      choiceIndex: 0,
      hooks: { onQuestTalk: (id) => adapter.onTalkNpc(id) },
    });
    expect(adapter.isTaken("sq51-cellar-tally-books")).toBe(true);
  });

  it("leaves an NPC without a node tree on the hardcoded fallback path", () => {
    const speakers = buildTownDialogue({
      npcs: [{ id: "npc-without-tree", name: "Nameless", rank: "Citizen" }],
      nodes,
      reputation: 0,
    });
    expect(speakers).toEqual([]);
  });

  it("reaches every dialogue node from the roots the UI exposes", () => {
    // A-13 added twelve hand-over nodes for sq62-sq65; Act II waves 1-2a added the
    // Redmarsh givers and their quest nodes; wave 2b added the last ten contracts
    // plus three field-giver entry nodes, and T-032's three signet-ring nodes.
    expect(nodes).toHaveLength(339);
    const reached = reachableDialogueNodeIds(nodes);
    const unreached = nodes.filter((n) => !reached.has(n.id)).map((n) => n.id);
    expect(unreached).toEqual([]);
    expect(danglingDialogueLinks(nodes)).toEqual([]);
  });
});
