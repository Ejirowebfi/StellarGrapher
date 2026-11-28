import type { ContractEvent } from "@/types";

/**
 * Resolves a raw search query to a Next.js route string, or null when the
 * query matches no known format. Both the SearchBar and the /search page
 * call this so they always agree on routing.
 *
 * Formats recognised:
 *  - Transaction hash: 64 lowercase hex characters
 *  - Contract ID: Soroban strkey — starts with C, 56 base-32 chars total
 *  - Account address: ED25519 strkey — starts with G, 56 base-32 chars total
 *  - Ledger sequence: one or more decimal digits
 */
export function resolveSearchRoute(raw: string): string | null {
  const q = raw.trim();
  if (!q) return null;

  if (/^[0-9a-fA-F]{64}$/.test(q)) return `/tx/${q}`;
  if (/^C[A-Z2-7]{55}$/.test(q)) return `/contract/${q}`;
  if (/^G[A-Z2-7]{55}$/.test(q)) return `/account/${q}`;
  if (/^\d+$/.test(q)) return `/ledger/${q}`;

  return `/search?q=${encodeURIComponent(q)}`;
}

export type SearchCategory = "contracts" | "transactions" | "accounts" | "ledgers";

export const SEARCH_CATEGORIES: { key: SearchCategory; label: string }[] = [
  { key: "contracts", label: "Contracts" },
  { key: "transactions", label: "Transactions" },
  { key: "accounts", label: "Accounts" },
  { key: "ledgers", label: "Ledgers" },
];

export const MAX_HITS_PER_CATEGORY = 3;

export interface SearchHit {
  category: SearchCategory;
  id: string;
  href: string;
}

const ROUTE_CATEGORIES: Record<string, SearchCategory> = {
  contract: "contracts",
  tx: "transactions",
  account: "accounts",
  ledger: "ledgers",
};

/** The hit for a query that is itself a complete identifier, or null. */
export function exactSearchHit(raw: string): SearchHit | null {
  const href = resolveSearchRoute(raw);
  const category = href ? ROUTE_CATEGORIES[href.split("/")[1]] : undefined;
  return href && category ? { category, id: raw.trim(), href } : null;
}

/** Every record that a set of matching events points at, in the events' order. */
export function searchHitsFromEvents(events: ContractEvent[]): SearchHit[] {
  return events.flatMap((e) => {
    const accounts = [...e.topic, e.value].join(" ").match(/\bG[A-Z2-7]{55}\b/g) ?? [];
    return [e.contractId, e.txHash, String(e.ledger), ...accounts].flatMap(
      (id) => exactSearchHit(id) ?? []
    );
  });
}

/** Group hits by category, dropping duplicates and capping each group. Empty groups are left out. */
export function groupSearchHits(hits: SearchHit[]) {
  return SEARCH_CATEGORIES.map(({ key, label }) => {
    const unique = new Map(hits.filter((h) => h.category === key).map((h) => [h.href, h]));
    return { key, label, hits: Array.from(unique.values()).slice(0, MAX_HITS_PER_CATEGORY) };
  }).filter((group) => group.hits.length > 0);
}
