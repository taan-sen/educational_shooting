import { SYMBOL_POOL } from "./constants";

const LETTER_RE = /^[a-zA-Z]$/;

export function normalizeKey(key: string): string | null {
  if (!key) return null;
  if (key.length === 1) {
    if (LETTER_RE.test(key)) return key.toLowerCase();
    if (/[0-9]/.test(key)) return key;
    if (key === "." || key === "," || key === "[" || key === "]" || key === "\\") {
      return key;
    }
    return null;
  }
  switch (key) {
    case "BracketLeft":
      return "[";
    case "BracketRight":
      return "]";
    case "Backslash":
      return "\\";
    case "Period":
      return ".";
    case "Comma":
      return ",";
    default:
      return null;
  }
}

export function pickSymbol(usedKeys: Set<string>): { display: string; key: string } | null {
  const available = SYMBOL_POOL.filter((s) => !usedKeys.has(symbolToKey(s)));
  if (available.length === 0) return null;
  const chosen = available[Math.floor(Math.random() * available.length)];
  const isLetter = LETTER_RE.test(chosen);
  const display = isLetter && Math.random() < 0.5 ? chosen.toLowerCase() : chosen;
  return { display, key: symbolToKey(chosen) };
}

export function symbolToKey(symbol: string): string {
  return LETTER_RE.test(symbol) ? symbol.toLowerCase() : symbol;
}
