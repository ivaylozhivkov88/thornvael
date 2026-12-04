import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { loadMissionContent } from "../src/missioncontent";

const ROOT = resolve(__dirname, "..");

/** Serves the game's public/ data files so the real epilogue composition runs in Node. */
beforeAll(() => {
  vi.stubGlobal("fetch", async (input: string | URL | Request) => {
    const url = String(input);
    const rel = url.slice(url.indexOf("data/"));
    const body = readFileSync(resolve(ROOT, "public", rel), "utf8");
    return { ok: true, json: async () => JSON.parse(body) } as Response;
  });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("Act I closing epilogue", () => {
  it("ends on one place, within 250 words", async () => {
    const content = await loadMissionContent("m11");
    const epilogue = content?.victory_epilogue ?? [];
    expect(epilogue.length).toBeGreaterThan(0);

    const closing = epilogue[epilogue.length - 1].line;
    const words = closing.trim().split(/\s+/);
    expect(words.length).toBeLessThanOrEqual(250);

    expect(closing).toContain("Ashbrook");
    expect(closing).not.toContain("Sunken Ford");
    expect(closing).not.toContain("Cold Iron at the Fords");
    expect(closing).not.toContain("Border Fords");
  });
});
