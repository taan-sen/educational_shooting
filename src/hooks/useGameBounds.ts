import { useEffect, useState } from "react";
import { boundsFromViewport, type GameBounds } from "../game/bounds";

export function useGameBounds(): GameBounds {
  const [bounds, setBounds] = useState<GameBounds>(() =>
    boundsFromViewport(window.innerWidth, window.innerHeight)
  );

  useEffect(() => {
    const update = () => {
      setBounds(boundsFromViewport(window.innerWidth, window.innerHeight));
    };
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return bounds;
}
