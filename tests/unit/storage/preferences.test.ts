import { beforeEach, describe, expect, it } from "vitest";
import {
  clearPreferences,
  PREFERENCES_STORAGE_KEY,
  parsePreferences,
  readPreferences,
  writePreferences,
} from "@/lib/storage/preferences";

const validPreferences = {
  version: 1 as const,
  scenarioId: "fallback-success",
  providers: [
    { id: "northstar", enabled: true, priority: 1 },
    { id: "beacon", enabled: false, priority: 2 },
    { id: "cobalt", enabled: true, priority: 3 },
  ],
};

describe("playground preferences", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("parses a valid non-sensitive preference record", () => {
    expect(parsePreferences(JSON.stringify(validPreferences))).toEqual(validPreferences);
  });

  it("rejects malformed JSON", () => {
    expect(parsePreferences("not-json")).toBeNull();
  });

  it("rejects unknown providers", () => {
    const preferences = {
      ...validPreferences,
      providers: validPreferences.providers.map((provider, index) =>
        index === 0 ? { ...provider, id: "unknown" } : provider,
      ),
    };

    expect(parsePreferences(JSON.stringify(preferences))).toBeNull();
  });

  it("rejects duplicate priorities", () => {
    const preferences = {
      ...validPreferences,
      providers: validPreferences.providers.map((provider, index) =>
        index === 1 ? { ...provider, priority: 1 } : provider,
      ),
    };

    expect(parsePreferences(JSON.stringify(preferences))).toBeNull();
  });

  it("rejects an unknown scenario", () => {
    expect(
      parsePreferences(JSON.stringify({ ...validPreferences, scenarioId: "unknown" })),
    ).toBeNull();
  });

  it("rejects oversized storage values", () => {
    expect(parsePreferences("x".repeat(16_385))).toBeNull();
  });

  it("writes, reads, and clears only its own storage key", () => {
    window.localStorage.setItem("unrelated", "keep");

    expect(writePreferences(window.localStorage, validPreferences)).toBe(true);
    expect(readPreferences(window.localStorage)).toEqual(validPreferences);
    expect(clearPreferences(window.localStorage)).toBe(true);
    expect(window.localStorage.getItem(PREFERENCES_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem("unrelated")).toBe("keep");
  });
});
