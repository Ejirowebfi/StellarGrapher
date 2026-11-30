/**
 * Recently viewed detail pages, kept in localStorage so the feature needs no
 * backend. Newest entries come first.
 */
export const RECENTLY_VIEWED_STORAGE_KEY = "prism:recently-viewed";
export const MAX_RECENTLY_VIEWED = 5;

export type RecentEntityType = "contract" | "transaction" | "ledger";

export interface RecentEntry {
  type: RecentEntityType;
  id: string;
  viewedAt: number;
}

function isRecentEntry(value: unknown): value is RecentEntry {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.type === "contract" || candidate.type === "transaction" || candidate.type === "ledger") &&
    typeof candidate.id === "string" &&
    typeof candidate.viewedAt === "number" &&
    Number.isFinite(new Date(candidate.viewedAt).getTime())
  );
}

export function readRecentlyViewed(): RecentEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecentEntry).slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
}

/** Moves the entity to the top of the list, dropping the oldest past the limit. */
export function recordView(type: RecentEntityType, id: string): void {
  if (typeof window === "undefined") return;
  const others = readRecentlyViewed().filter((entry) => entry.type !== type || entry.id !== id);
  const updated = [{ type, id, viewedAt: Date.now() }, ...others].slice(0, MAX_RECENTLY_VIEWED);
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Storage can be full or disabled; history is best-effort only.
  }
}

export function clearRecentlyViewed(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
  } catch {
    // Storage disabled; there is nothing to clear.
  }
}
