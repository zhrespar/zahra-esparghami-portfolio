"use client";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState("Copy address");
  return (
    <button type="button" className="btn" aria-live="polite"
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setState("Address copied"); }
        catch { setState("Select the address to copy it"); }
      }}>{state}</button>
  );
}
