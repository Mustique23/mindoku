"use client";

import { Lightbulb, Pencil, RefreshCw, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function GameControls({
  onNewPuzzle,
  onResetGame,
  showNewPuzzle = true,
}: {
  onNewPuzzle?: () => void;
  onResetGame?: () => void;
  showNewPuzzle?: boolean;
}) {
  const { notesMode, isComplete, toggleNotesMode, useHint, resetGame, startNewPuzzle } =
    useGameStore();
  const handleNewPuzzle = onNewPuzzle ?? startNewPuzzle;
  const handleResetGame = onResetGame ?? resetGame;

  return (
    <div className="grid grid-cols-2 gap-2">
      {showNewPuzzle && (
        <Button className="col-span-2" onClick={handleNewPuzzle} type="button">
          <RefreshCw className="h-4 w-4" />
          New Puzzle
        </Button>
      )}
      <Button
        className={cn(notesMode && "border-primary/60 bg-primary/15 text-primary hover:bg-primary/20")}
        disabled={isComplete}
        onClick={toggleNotesMode}
        type="button"
        variant="outline"
      >
        <Pencil className="h-4 w-4" />
        Notes
      </Button>
      <Button disabled={isComplete} onClick={useHint} type="button" variant="outline">
        <Lightbulb className="h-4 w-4" />
        Hint
      </Button>
      <Button className="col-span-2" onClick={handleResetGame} type="button" variant="secondary">
        <RotateCcw className="h-4 w-4" />
        Reset
      </Button>
    </div>
  );
}
