import { useEffect, useRef, useState } from "react";
import {
  MAX_REACH_MAX,
  MAX_REACH_MIN,
  SPEED_MAX,
  SPEED_MIN,
} from "../game/constants";
import type { Settings } from "../game/types";

interface Props {
  settings: Settings;
  onSpeed: (v: number) => void;
  onMaxReach: (v: number) => void;
  onOpenChange: (open: boolean) => void;
}

export function SettingsPanel({ settings, onSpeed, onMaxReach, onOpenChange }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onOpenChange(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={rootRef}>
      <button
        className="settings-button"
        aria-label="Settings"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </button>

      {open && (
        <div className="settings-panel" role="dialog" aria-label="Game settings">
          <h2>Settings</h2>
          <div className="field">
            <label>
              <span>Soldier speed</span>
              <span className="val">{Math.round(settings.soldierSpeed)}</span>
            </label>
            <input
              type="range"
              min={SPEED_MIN}
              max={SPEED_MAX}
              step={5}
              value={settings.soldierSpeed}
              onChange={(e) => onSpeed(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>
              <span>Soldiers to destroy gun</span>
              <span className="val">{settings.maxReach}</span>
            </label>
            <input
              type="range"
              min={MAX_REACH_MIN}
              max={MAX_REACH_MAX}
              step={1}
              value={settings.maxReach}
              onChange={(e) => onMaxReach(Number(e.target.value))}
            />
          </div>
          <div className="hint">
            Speed applies to newly spawned soldiers. Threshold takes effect immediately.
          </div>
        </div>
      )}
    </div>
  );
}
