import { useEffect } from "react";
import { normalizeKey } from "../game/symbols";

export function useKeyboard(
  onKey: (normalized: string) => void,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      const normalized = normalizeKey(e.key) ?? normalizeKey(e.code);
      if (!normalized) return;
      onKey(normalized);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey, enabled]);
}
