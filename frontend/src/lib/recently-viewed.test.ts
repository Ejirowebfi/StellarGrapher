import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearRecentlyViewed, readRecentlyViewed, recordView, RECENTLY_VIEWED_STORAGE_KEY } from "./recently-viewed";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

describe("recently viewed", () => {
  it("keeps the five newest views, newest first", () => {
    for (const id of ["1", "2", "3", "4", "5", "6"]) recordView("ledger", id);
    expect(readRecentlyViewed().map((e) => e.id)).toEqual(["6", "5", "4", "3", "2"]);
  });

  it("moves a revisited entity to the top without duplicating it", () => {
    recordView("contract", "C1");
    recordView("transaction", "T1");
    recordView("contract", "C1");
    expect(readRecentlyViewed().map((e) => e.id)).toEqual(["C1", "T1"]);
  });

  it("ignores corrupt storage and clears history", () => {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, "not json");
    expect(readRecentlyViewed()).toEqual([]);
    recordView("ledger", "1");
    clearRecentlyViewed();
    expect(readRecentlyViewed()).toEqual([]);
  });
});
