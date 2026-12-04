import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  normalizeVoiceHashKey,
  resolveDialogueVoiceClip,
} from "../src/audio-catalog";
import { TEXT_VOICE_INDEX } from "../src/voice-clips";

interface CutsceneLine {
  speaker: string;
  line: string;
  mood?: string;
}

interface Cutscene {
  id: string;
  act: number;
  timing: string;
  lines: CutsceneLine[];
}

const ROOT = resolve(__dirname, "..");
const VOICE_DIR = resolve(ROOT, "public", "audio", "voices");
const CUTSCENES = JSON.parse(
  readFileSync(
    resolve(ROOT, "public", "data", "content", "cutscenes.json"),
    "utf8",
  ),
) as Cutscene[] | { cutscenes: Cutscene[] };

function clipPath(id: string): string {
  return resolve(VOICE_DIR, `${id}.m4a`);
}

const cutscenes = Array.isArray(CUTSCENES) ? CUTSCENES : CUTSCENES.cutscenes;
const allLines = cutscenes.flatMap((cs) =>
  cs.lines.map((line, index) => ({ cs, line, index })),
);

describe("Voice clip coverage", () => {
  it("every cutscene line resolves through the text voice index", () => {
    const unresolved = allLines
      .filter(({ line }) => !TEXT_VOICE_INDEX[normalizeVoiceHashKey(line.line)])
      .map(
        ({ cs, line, index }) =>
          `${cs.id} #${index} (${line.speaker}): ${line.line}`,
      );
    expect(unresolved).toEqual([]);
  });

  it("every resolved cutscene clip has a file on disk", () => {
    const missing = allLines
      .map(({ cs, line, index }) => {
        const id = TEXT_VOICE_INDEX[normalizeVoiceHashKey(line.line)];
        return id && !existsSync(clipPath(id))
          ? `${cs.id} #${index} → ${id}`
          : null;
      })
      .filter((entry): entry is string => entry !== null);
    expect(missing).toEqual([]);
  });

  it("the dialogue resolver never returns an id without a file", () => {
    const missing = allLines
      .map(({ cs, line, index }) => {
        const id = resolveDialogueVoiceClip(line.speaker, line.line, cs.id);
        return id && !existsSync(clipPath(id))
          ? `${cs.id} #${index} → ${id}`
          : null;
      })
      .filter((entry): entry is string => entry !== null);
    expect(missing).toEqual([]);
  });

  it("every text voice index target has a file on disk", () => {
    const missing = Object.entries(TEXT_VOICE_INDEX)
      .filter(([, id]) => !existsSync(clipPath(id)))
      .map(([hash, id]) => `${hash} → ${id}`);
    expect(missing).toEqual([]);
  });
});
