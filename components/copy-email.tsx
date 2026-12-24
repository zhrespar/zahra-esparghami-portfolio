"use client";
import { useState } from "react";

export function CopyEmail({ email, t }: { email: string; t: { copy: string; copied: string; failed: string } }) {
  const [state, setState] = useState(t.copy);
  return (
    <button type="button" className="btn" aria-live="polite"
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setState(t.copied); }
        catch { setState(t.failed); }
      }}>{state}</button>
  );
}
