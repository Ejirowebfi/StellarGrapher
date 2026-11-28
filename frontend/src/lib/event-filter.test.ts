import { describe, expect, it } from "vitest";
import { filterEventsByTopic } from "./event-filter";
import type { ContractEvent } from "@/types";

function event(id: string, topic: string[]): ContractEvent {
  return { id, contractId: "C", type: "contract", topic, value: "", txHash: "a", ledger: 1, timestamp: "2026-01-01T00:00:00Z" };
}

const events = [event("1", ["transfer", "alice"]), event("2", ["mint", "transfer-agent"]), event("3", [])];
const ids = (list: ContractEvent[]) => list.map((e) => e.id);

describe("filterEventsByTopic", () => {
  it("keeps everything for a blank query", () => {
    expect(ids(filterEventsByTopic(events, "  "))).toEqual(["1", "2", "3"]);
  });

  it("matches only topic[0] by default, ignoring case", () => {
    expect(ids(filterEventsByTopic(events, "TRANS"))).toEqual(["1"]);
  });

  it("matches any topic when asked", () => {
    expect(ids(filterEventsByTopic(events, "transfer", true))).toEqual(["1", "2"]);
  });
});
