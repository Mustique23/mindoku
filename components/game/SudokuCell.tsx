"use client";

import { motion, useReducedMotion } from "framer-motion";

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
  isCoachHighlight: boolean;
  isCoachCandidate: boolean;
  isCoachSelected: boolean;
  isCompletionPulse: boolean;
  errorFeedbackToken: number;
  completionPulseToken: number;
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
  isCoachHighlight,
  isCoachCandidate,
  isCoachSelected,
  isCompletionPulse,
  errorFeedbackToken,
  completionPulseToken,
  isComplete,
  onSelect,
}: SudokuCellProps) {
  const reduceMotion = useReducedMotion();
  const row = Math.floor(index / 9);
  const column = index % 9;
  const restingScale = isSelected ? 1.035 : 1;
  const pulseScale = isSelected ? 1.048 : 1.022;

  return (
    <motion.button
      animate={{
        scale:
          !reduceMotion && isCompletionPulse && completionPulseToken > 0
            ? [restingScale, pulseScale, restingScale]
            : restingScale,
        x: !reduceMotion && (errorFeedbackToken || isConflict) ? [0, -2, 2, -1, 0] : 0,
      }}
      aria-label={`Sudoku cell row ${row + 1} column ${column + 1}`}
      className={cn(
        "relative grid aspect-square min-h-0 overflow-hidden place-items-center border-border/70 bg-background/55 text-center transition-[background-color,box-shadow,border-color,color] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        column !== 8 && "border-r",
        row !== 8 && "border-b",
        column === 2 || column === 5 ? "border-r-primary/45" : "",
        row === 2 || row === 5 ? "border-b-primary/45" : "",
        isPeer && "bg-primary/8",
        isSameNumber && "bg-accent/14 text-accent-foreground",
        isCoachHighlight && "bg-primary/12",
        isCoachCandidate && "bg-warning/15 shadow-[inset_0_0_0_1px_hsl(var(--warning)_/_0.55)]",
        isCoachSelected && "z-10 shadow-[inset_0_0_0_2px_hsl(var(--primary)),0_0_18px_rgb(129_140_248_/_0.2)]",
        isSelected && "z-10 bg-primary/20 shadow-[inset_0_0_0_2px_hsl(var(--primary))]",
        isConflict && "bg-destructive/16 text-destructive shadow-[inset_0_0_0_2px_hsl(var(--destructive))]",
        isComplete && value && "bg-success/10",
      )}
      onClick={() => onSelect(index)}
      transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
      type="button"
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
    >
      {!reduceMotion && isCompletionPulse && completionPulseToken > 0 && (
        <motion.span
          animate={{
            opacity: [0, 0.88, 0],
            x: ["-115%", "145%"],
          }}
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3/4 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          initial={{ opacity: 0, x: "-115%" }}
          key={`unit-${completionPulseToken}`}
          transition={{ duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
      {!reduceMotion && isCompletionPulse && completionPulseToken > 0 && (
        <motion.span
          animate={{ opacity: [0, 0.72, 0] }}
          className="pointer-events-none absolute inset-0 z-[9] bg-success/20"
          initial={{ opacity: 0 }}
          key={`glow-${completionPulseToken}`}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      )}
      {!reduceMotion && isCompletionPulse && completionPulseToken > 0 && (
        <motion.span
          animate={{
            borderColor: [
              "rgb(129 140 248 / 0)",
              "rgb(129 140 248 / 0.72)",
              "rgb(34 197 94 / 0)",
            ],
            boxShadow: [
              "inset 0 0 0 0 rgb(129 140 248 / 0), 0 0 0 rgb(34 197 94 / 0)",
              "inset 0 0 0 1px rgb(129 140 248 / 0.55), 0 0 16px rgb(34 197 94 / 0.22)",
              "inset 0 0 0 0 rgb(34 197 94 / 0), 0 0 0 rgb(34 197 94 / 0)",
            ],
          }}
          className="pointer-events-none absolute inset-0 z-[11] border border-transparent"
          initial={{ borderColor: "rgb(129 140 248 / 0)" }}
          key={`ring-${completionPulseToken}`}
          transition={{ duration: 1.02, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
      {!reduceMotion && errorFeedbackToken > 0 && (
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
            "relative z-20 font-display text-xl font-semibold tracking-normal sm:text-2xl lg:text-3xl",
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
        <span className="relative z-20 grid h-full w-full grid-cols-3 grid-rows-3 p-1 text-[9px] font-medium leading-none text-muted-foreground sm:text-[10px]">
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
