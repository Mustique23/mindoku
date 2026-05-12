"use client";

import { motion } from "framer-motion";

import { sudokuValues } from "@/lib/sudoku/candidates";
import type { SudokuCellValue, SudokuValue } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";

type SudokuCellProps = {
  index: number;
  value: SudokuCellValue;
  notes: SudokuValue[];
  isGiven: boolean;
  isSelected: boolean;
  isPeer: boolean;
  isSameNumber: boolean;
  isConflict: boolean;
  errorFeedbackToken: number;
  isComplete: boolean;
  onSelect: (index: number) => void;
};

export function SudokuCell({
  index,
  value,
  notes,
  isGiven,
  isSelected,
  isPeer,
  isSameNumber,
  isConflict,
  errorFeedbackToken,
  isComplete,
  onSelect,
}: SudokuCellProps) {
  const row = Math.floor(index / 9);
  const column = index % 9;

  return (
    <motion.button
      animate={{
        scale: isSelected ? 1.035 : 1,
        x: errorFeedbackToken || isConflict ? [0, -2, 2, -1, 0] : 0,
      }}
      aria-label={`Sudoku cell row ${row + 1} column ${column + 1}`}
      className={cn(
        "relative grid aspect-square min-h-0 place-items-center border-border/70 bg-background/55 text-center transition-colors focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        column !== 8 && "border-r",
        row !== 8 && "border-b",
        column === 2 || column === 5 ? "border-r-primary/45" : "",
        row === 2 || row === 5 ? "border-b-primary/45" : "",
        isPeer && "bg-primary/8",
        isSameNumber && "bg-accent/14 text-accent-foreground",
        isSelected && "z-10 bg-primary/20 shadow-[inset_0_0_0_2px_hsl(var(--primary))]",
        isConflict && "bg-destructive/16 text-destructive shadow-[inset_0_0_0_2px_hsl(var(--destructive))]",
        isComplete && value && "bg-success/10",
      )}
      onClick={() => onSelect(index)}
      transition={{ duration: 0.16, ease: "easeOut" }}
      type="button"
      whileTap={{ scale: 0.97 }}
    >
      {errorFeedbackToken > 0 && (
        <motion.span
          animate={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 bg-destructive/20"
          initial={{ opacity: 1 }}
          key={errorFeedbackToken}
          transition={{ duration: 0.38, ease: "easeOut" }}
        />
      )}
      {value ? (
        <motion.span
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "font-display text-xl font-semibold tracking-normal sm:text-2xl lg:text-3xl",
            isGiven ? "text-foreground" : "text-primary",
            isConflict && "text-destructive",
          )}
          initial={{ opacity: 0, y: 3 }}
          key={value}
          transition={{ duration: 0.14 }}
        >
          {value}
        </motion.span>
      ) : (
        <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-1 text-[9px] font-medium leading-none text-muted-foreground sm:text-[10px]">
          {sudokuValues.map((note) => (
            <span className="grid place-items-center" key={note}>
              {notes.includes(note) ? note : ""}
            </span>
          ))}
        </span>
      )}
    </motion.button>
  );
}
