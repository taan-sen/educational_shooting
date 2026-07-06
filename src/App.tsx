import { useCallback, useEffect, useRef, useState } from "react";
import { GameBoard } from "./components/GameBoard";
import { GameOverOverlay } from "./components/GameOverOverlay";
import { HUD } from "./components/HUD";
import { SettingsPanel } from "./components/SettingsPanel";
import { GameEngine } from "./game/engine";
import { useGameBounds } from "./hooks/useGameBounds";
import { useGameLoop } from "./hooks/useGameLoop";
import { useKeyboard } from "./hooks/useKeyboard";
import { useSettings } from "./hooks/useSettings";

export default function App() {
  const { settings, setSpeed, setMaxReach } = useSettings();
  const engineRef = useRef<GameEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new GameEngine(settings);
  }
  const [, setTick] = useState(0);
  const [nowMs, setNowMs] = useState(() => performance.now());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const bounds = useGameBounds();

  useEffect(() => {
    engineRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    engineRef.current?.setBounds(bounds);
  }, [bounds]);

  useGameLoop((dt, now) => {
    engineRef.current?.update(dt, now);
    setNowMs(now);
    setTick((t) => (t + 1) % 1_000_000);
  });

  const onKey = useCallback((normalized: string) => {
    setShowHint(false);
    const engine = engineRef.current;
    if (!engine) return;
    engine.tryTarget(normalized);
  }, []);

  const snapshot = engineRef.current!.snapshot();

  useKeyboard(onKey, !settingsOpen && snapshot.phase !== "destroying");

  const handleRestart = useCallback(() => {
    engineRef.current?.reset(settings);
    setTick((t) => t + 1);
  }, [settings]);

  return (
    <div className="app-root">
      <GameBoard snapshot={snapshot} nowMs={nowMs} maxReach={settings.maxReach} />

      <HUD
        score={snapshot.score}
        reached={snapshot.reachedCount}
        maxReach={settings.maxReach}
      />

      <SettingsPanel
        settings={settings}
        onSpeed={setSpeed}
        onMaxReach={setMaxReach}
        onOpenChange={setSettingsOpen}
      />

      {showHint &&
        snapshot.phase !== "gameOver" &&
        snapshot.phase !== "destroying" && (
        <div className="intro-hint">
          Press the letter, digit, or symbol above a soldier's head to fire.
        </div>
      )}

      {snapshot.phase === "gameOver" && (
        <GameOverOverlay score={snapshot.score} onRestart={handleRestart} />
      )}
    </div>
  );
}
