"use client";

import { useEffect, useMemo } from "react";

import { SudokuCell } from "@/components/game/SudokuCell";
import type { CoachExplanation } from "@/lib/sudoku/coach";
import type { SudokuValue } from "@/lib/sudoku/puzzles";
import { getBoxStart, getColumn, getConflictingIndexes, getRow } from "@/lib/sudoku/validator";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function SudokuBoard({
  className,
  coachExplanation,
}: {
  className?: string;
  coachExplanation?: CoachExplanation | null;
}) {
  const {
    board,
    notes,
    givenCells,
    selectedIndex,
    errorFeedback,
    isComplete,
    completedUnitPulse,
    selectCell,
    placeNumber,
    clearCell,
  } = useGameStore();

  const conflicts = useMemo(() => getConflictingIndexes(board), [board]);
  const selectedValue = selectedIndex === null ? null : board[selectedIndex];
  const selectedRow = selectedIndex === null ? null : getRow(selectedIndex);
  const selectedColumn = selectedIndex === null ? null : getColumn(selectedIndex);
  const selectedBoxStart = selectedIndex === null ? null : getBoxStart(selectedIndex);
  const coachHighlightSet = useMemo(
    () => new Set(coachExplanation?.highlightIndexes ?? []),
    [coachExplanation],
  );
  const coachCandidateSet = useMemo(
    () => new Set(coachExplanation?.candidateIndexes ?? []),
    [coachExplanation],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (/^[1-9]$/.test(event.key)) {
        event.preventDefault();
        placeNumber(Number(event.key) as SudokuValue);
      }

      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        clearCell();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [clearCell, placeNumber]);

  return (
    <div
      className={cn(
        "grid aspect-square w-full max-w-[min(92vw,620px)] grid-cols-9 overflow-hidden rounded-lg border border-primary/35 bg-card shadow-glow",
        isComplete && "border-success/50",
        className,
      )}
    >
      {board.map((value, index) => {
        const row = getRow(index);
        const column = getColumn(index);
        const box = Math.floor(row / 3) * 3 + Math.floor(column / 3);
        const isSelected = selectedIndex === index;
        const isCompletionPulse = Boolean(
          completedUnitPulse &&
            (completedUnitPulse.rows.includes(row) ||
              completedUnitPulse.columns.includes(column) ||
              completedUnitPulse.boxes.includes(box)),
        );
        const isPeer =
          selectedIndex !== null &&
          (row === selectedRow ||
            column === selectedColumn ||
            (index >= selectedBoxStart! &&
              index < selectedBoxStart! + 21 &&
              Math.floor((index - selectedBoxStart!) / 9) < 3 &&
              ((index - selectedBoxStart!) % 9) < 3));
        const isSameNumber = Boolean(value && selectedValue && value === selectedValue);

        return (
          <SudokuCell
            index={index}
            errorFeedbackToken={errorFeedback?.index === index ? errorFeedback.token : 0}
            isComplete={isComplete}
            isCompletionPulse={isCompletionPulse}
            isConflict={conflicts.has(index)}
            isCoachCandidate={coachCandidateSet.has(index)}
            isCoachHighlight={coachHighlightSet.has(index)}
            isCoachSelected={coachExplanation?.selectedIndex === index}
            isGiven={givenCells[index]}
            isPeer={isPeer && !isSelected}
            isSameNumber={isSameNumber && !isSelected}
            isSelected={isSelected}
            key={index}
            completionPulseToken={completedUnitPulse?.token ?? 0}
            notes={notes[index]}
            onSelect={selectCell}
            value={value}
          />
        );
      })}
    </div>
  );
}
