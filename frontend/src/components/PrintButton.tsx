"use client";

import { useEffect, useState } from "react";
import { formatTimestampUtc } from "@/lib/format";

/**
 * Opens the browser's print dialog, which also offers "Save as PDF". The
 * print-only line records when the snapshot was taken, and is refreshed for
 * prints started from the browser menu too.
 */
export default function PrintButton({ network }: { network: string }) {
  const [printedAt, setPrintedAt] = useState<string | null>(null);

  useEffect(() => {
    const stamp = () => setPrintedAt(new Date().toISOString());
    stamp();
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => window.print()}
        className="shrink-0 rounded border border-prism-border px-2 py-1 text-xs text-prism-muted hover:text-prism-strong print:hidden"
      >
        Print / Save as PDF
      </button>
      <span className="hidden print:block shrink-0 text-xs text-prism-muted">
        Network: {network}
        {printedAt && ` · Snapshot printed ${formatTimestampUtc(printedAt)}`}
      </span>
    </>
  );
}
