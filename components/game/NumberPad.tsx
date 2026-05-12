"use client";

import { Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { sudokuValues } from "@/lib/sudoku/candidates";
import type { SudokuValue } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function NumberPad() {
  const { board, selectedIndex, notesMode, isComplete, placeNumber, clearCell } = useGameStore();
  const selectedValue = selectedIndex === null ? null : board[selectedIndex];

  return (
    <div className="grid w-full grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
      {sudokuValues.map((value) => (
        <Button
          className={cn(
            "h-12 text-base sm:h-14 sm:text-lg",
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
        className="h-12 sm:h-14"
        disabled={isComplete}
        onClick={clearCell}
        type="button"
        variant="outline"
      >
        <Delete className="h-4 w-4" />
      </Button>
      <div className="col-span-5 rounded-md border border-border/70 bg-secondary/60 px-3 py-2 text-center text-xs text-muted-foreground sm:col-span-10 lg:col-span-5">
        {notesMode ? "Pencil mode: tap numbers to toggle notes." : "Keyboard 1-9 works. Delete clears the cell."}
      </div>
    </div>
  );
}
