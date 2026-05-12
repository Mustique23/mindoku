"use client";

import { Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { sudokuValues } from "@/lib/sudoku/candidates";
import type { SudokuValue } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function NumberPad({ orientation = "horizontal" }: { orientation?: "horizontal" | "keypad" }) {
  const { board, selectedIndex, notesMode, isComplete, placeNumber, clearCell } = useGameStore();
  const selectedValue = selectedIndex === null ? null : board[selectedIndex];
  const isKeypad = orientation === "keypad";

  return (
    <div className={cn("grid w-full gap-2", isKeypad ? "grid-cols-3" : "grid-cols-5 sm:grid-cols-10")}>
      {sudokuValues.map((value) => (
        <Button
          className={cn(
            isKeypad ? "h-16 text-2xl" : "h-12 text-base sm:h-14 sm:text-lg",
            selectedValue === value && "bg-primary/20 text-primary hover:bg-primary/25",
          )}
          disabled={isComplete}
          key={value}
          onClick={() => placeNumber(value as SudokuValue)}
          type="button"
          variant={selectedValue === value ? "outline" : "secondary"}
        >
          {value}
        </Button>
      ))}
      <Button
        aria-label="Clear selected cell"
        className={cn(isKeypad ? "col-span-3 h-14" : "h-12 sm:h-14")}
        disabled={isComplete}
        onClick={clearCell}
        type="button"
        variant="outline"
      >
        <Delete className="h-4 w-4" />
      </Button>
      <div
        className={cn(
          "rounded-md border border-border/70 bg-secondary/60 px-3 py-2 text-center text-xs text-muted-foreground",
          isKeypad ? "hidden" : "col-span-5 sm:col-span-10",
        )}
      >
        {notesMode ? "Pencil mode: tap numbers to toggle notes." : "Keyboard 1-9 works. Delete clears the cell."}
      </div>
    </div>
  );
}
