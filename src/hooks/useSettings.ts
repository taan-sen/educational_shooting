import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_MAX_REACH,
  DEFAULT_SOLDIER_SPEED,
  MAX_REACH_MAX,
  MAX_REACH_MIN,
  SPEED_MAX,
  SPEED_MIN,
} from "../game/constants";
import type { Settings } from "../game/types";

const KEY_SPEED = "cannon-defense-speed";
const KEY_MAX_REACH = "cannon-defense-max-reach";

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function load(): Settings {
  try {
    const rawSpeed = localStorage.getItem(KEY_SPEED);
    const rawMax = localStorage.getItem(KEY_MAX_REACH);
    const speed = rawSpeed !== null ? Number(rawSpeed) : DEFAULT_SOLDIER_SPEED;
    const maxReach = rawMax !== null ? Number(rawMax) : DEFAULT_MAX_REACH;
    return {
      soldierSpeed: Number.isFinite(speed)
        ? clamp(speed, SPEED_MIN, SPEED_MAX)
        : DEFAULT_SOLDIER_SPEED,
      maxReach: Number.isFinite(maxReach)
        ? clamp(Math.round(maxReach), MAX_REACH_MIN, MAX_REACH_MAX)
        : DEFAULT_MAX_REACH,
    };
  } catch {
    return { soldierSpeed: DEFAULT_SOLDIER_SPEED, maxReach: DEFAULT_MAX_REACH };
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => load());

  useEffect(() => {
    try {
      localStorage.setItem(KEY_SPEED, String(settings.soldierSpeed));
      localStorage.setItem(KEY_MAX_REACH, String(settings.maxReach));
    } catch {
      // ignore
    }
  }, [settings]);

  const setSpeed = useCallback((v: number) => {
    setSettings((s) => ({ ...s, soldierSpeed: clamp(v, SPEED_MIN, SPEED_MAX) }));
  }, []);
  const setMaxReach = useCallback((v: number) => {
    setSettings((s) => ({
      ...s,
      maxReach: clamp(Math.round(v), MAX_REACH_MIN, MAX_REACH_MAX),
    }));
  }, []);

  return { settings, setSpeed, setMaxReach };
}
