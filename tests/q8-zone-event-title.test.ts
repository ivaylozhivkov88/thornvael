import { describe, expect, it } from "vitest";
import { zoneEventTitle } from "../src/zone-events";

describe("zone event popup title (Q8)", () => {
  it("uses the zone display name instead of the raw event slug", () => {
    expect(zoneEventTitle("evt-outskirts-kiln-row", "Thornwick Outskirts")).toBe(
      "A Moment on the Road: Thornwick Outskirts",
    );
  });

  it("falls back to a readable title when the zone name is missing", () => {
    expect(zoneEventTitle("evt-outskirts-kiln-row")).toBe("A Moment on the Road: Outskirts Kiln Row");
  });

  it("never exposes slug hyphens or the evt- prefix", () => {
    const title = zoneEventTitle("evt-some-zone-event", null);
    expect(title).not.toContain("evt-");
    expect(title).not.toContain("-");
  });
});
