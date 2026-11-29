"use client";

import { useEffect } from "react";
import { recordView, type RecentEntityType } from "@/lib/recently-viewed";

/** Adds a detail page to the recently viewed history. Renders nothing. */
export default function RecordView({ type, id }: { type: RecentEntityType; id: string }) {
  useEffect(() => {
    recordView(type, id);
  }, [type, id]);

  return null;
}
