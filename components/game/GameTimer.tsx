"use client";

import { useEffect } from "react";

import { useGameStore } from "@/store/gameStore";

export function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function GameTimer() {
  const elapsedSeconds = useGameStore((state) => state.elapsedSeconds);
  const isComplete = useGameStore((state) => state.isComplete);
  const tick = useGameStore((state) => state.tick);

  useEffect(() => {
    if (isComplete) {
      return;
    }

    const intervalId = window.setInterval(tick, 1000);

    return () => window.clearInterval(intervalId);
  }, [isComplete, tick]);

  return <span>{formatTime(elapsedSeconds)}</span>;
}
