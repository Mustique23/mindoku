"use client";

import { Lightbulb, Pencil, RefreshCw, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { softTap } from "@/lib/motion/presets";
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
  const reduceMotion = useReducedMotion();
  const handleNewPuzzle = onNewPuzzle ?? startNewPuzzle;
  const handleResetGame = onResetGame ?? resetGame;

  return (
    <div className="grid grid-cols-2 gap-2">
      {showNewPuzzle && (
        <motion.div className="col-span-2" whileTap={reduceMotion ? undefined : softTap}>
          <Button className="w-full" onClick={() => handleNewPuzzle()} type="button">
            <RefreshCw className="h-4 w-4" />
            New Puzzle
          </Button>
        </motion.div>
      )}
      <motion.div whileTap={reduceMotion || isComplete ? undefined : softTap}>
        <Button
          className={cn(
            "w-full",
            notesMode &&
              "border-primary/60 bg-primary/15 text-primary shadow-[0_0_22px_rgb(129_140_248_/_0.10)] hover:bg-primary/20",
          )}
          disabled={isComplete}
          onClick={toggleNotesMode}
          type="button"
          variant="outline"
        >
          <Pencil className="h-4 w-4" />
          Notes
        </Button>
      </motion.div>
      <motion.div whileTap={reduceMotion || isComplete ? undefined : softTap}>
        <Button
          className="w-full"
          disabled={isComplete}
          onClick={useHint}
          type="button"
          variant="outline"
        >
          <Lightbulb className="h-4 w-4" />
          Hint
        </Button>
      </motion.div>
      <motion.div className="col-span-2" whileTap={reduceMotion ? undefined : softTap}>
        <Button className="w-full" onClick={handleResetGame} type="button" variant="secondary">
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </motion.div>
    </div>
  );
}
