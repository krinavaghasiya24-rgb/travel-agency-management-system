import type { Location } from "react-router-dom";

export function returnPath(location: Location): string | null {
  const state: unknown = location.state;
  if (typeof state === "object" && state !== null && "from" in state) {
    const from = (state as { from: unknown }).from;
    if (typeof from === "string" && from.startsWith("/")) return from;
  }
  return null;
}

// END