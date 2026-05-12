import { getCandidates } from "@/lib/sudoku/candidates";
import type { SudokuGrid, SudokuValue } from "@/lib/sudoku/puzzles";
import { getBoxStart, getColumn, getConflictingIndexes, getRow } from "@/lib/sudoku/validator";

export type CoachStrategy =
  | "Select a cell"
  | "Conflict"
  | "Already filled"
  | "Naked Single"
  | "Hidden Single in row"
  | "Hidden Single in column"
  | "Hidden Single in box"
  | "No simple pattern found yet";

export type CoachHighlightScope = "row" | "column" | "box" | "conflict" | "none";

export type CoachExplanation = {
  strategy: CoachStrategy;
  tone: "neutral" | "success" | "warning";
  reasoning: string;
  candidates: SudokuValue[];
  selectedIndex: number | null;
  determinedValue: SudokuValue | null;
  highlightIndexes: number[];
  candidateIndexes: number[];
  scope: CoachHighlightScope;
};

type Unit = {
  scope: Exclude<CoachHighlightScope, "conflict" | "none">;
  label: string;
  indexes: number[];
};

export function explainSelectedCell(
  board: SudokuGrid,
  solution: SudokuGrid,
  selectedIndex: number | null,
): CoachExplanation {
  if (selectedIndex === null) {
    return {
      strategy: "Select a cell",
      tone: "neutral",
      reasoning: "Good question. Select a cell first, then I can narrow it down logically.",
      candidates: [],
      selectedIndex: null,
      determinedValue: null,
      highlightIndexes: [],
      candidateIndexes: [],
      scope: "none",
    };
  }

  const row = getRow(selectedIndex);
  const column = getColumn(selectedIndex);
  const boxIndexes = getBoxIndexes(selectedIndex);
  const selectedValue = board[selectedIndex];
  const conflicts = getConflictingIndexes(board);

  if (selectedValue && conflicts.has(selectedIndex)) {
    const candidateIndexes = getConflictPeers(board, selectedIndex, selectedValue);

    return {
      strategy: "Conflict",
      tone: "warning",
      reasoning: `This cell conflicts with another ${selectedValue} in its row, column, or box. Clear one of the matching values before reasoning further.`,
      candidates: [],
      selectedIndex,
      determinedValue: null,
      highlightIndexes: uniqueIndexes([selectedIndex, ...candidateIndexes]),
      candidateIndexes,
      scope: "conflict",
    };
  }

  if (selectedValue) {
    const expectedValue = solution[selectedIndex];
    const isSolvedValue = expectedValue === selectedValue;

    return {
      strategy: "Already filled",
      tone: isSolvedValue ? "success" : "warning",
      reasoning: isSolvedValue
        ? `This cell is already settled as ${selectedValue}. Review its row, column, and box to see why it stays consistent.`
        : "This cell is filled, but it does not match the known solution. Clear it before asking for a reasoning step.",
      candidates: [],
      selectedIndex,
      determinedValue: isSolvedValue ? selectedValue : null,
      highlightIndexes: uniqueIndexes([selectedIndex, ...getRowIndexes(row), ...getColumnIndexes(column), ...boxIndexes]),
      candidateIndexes: [],
      scope: "box",
    };
  }

  const candidates = getCandidates(board, selectedIndex);

  if (candidates.length === 0) {
    return {
      strategy: "Conflict",
      tone: "warning",
      reasoning: "No candidates remain for this cell. Something nearby is blocking every digit, so scan the row, column, and box for a conflict.",
      candidates,
      selectedIndex,
      determinedValue: null,
      highlightIndexes: uniqueIndexes([selectedIndex, ...getRowIndexes(row), ...getColumnIndexes(column), ...boxIndexes]),
      candidateIndexes: [],
      scope: "conflict",
    };
  }

  if (candidates.length === 1) {
    const [candidate] = candidates;

    return {
      strategy: "Naked Single",
      tone: "success",
      reasoning: `This is a Naked Single: only ${candidate} remains after the row, column, and box eliminate every other candidate.`,
      candidates,
      selectedIndex,
      determinedValue: candidate,
      highlightIndexes: uniqueIndexes([selectedIndex, ...getRowIndexes(row), ...getColumnIndexes(column), ...boxIndexes]),
      candidateIndexes: getEliminatingPeers(board, selectedIndex, candidate),
      scope: "box",
    };
  }

  const hiddenSingle = findHiddenSingle(board, selectedIndex, candidates);

  if (hiddenSingle) {
    return {
      strategy: hiddenSingle.strategy,
      tone: "success",
      reasoning: `This number appears as a candidate only once in this ${hiddenSingle.unit.label}. That means ${hiddenSingle.value} logically belongs here.`,
      candidates,
      selectedIndex,
      determinedValue: hiddenSingle.value,
      highlightIndexes: uniqueIndexes([selectedIndex, ...hiddenSingle.unit.indexes]),
      candidateIndexes: hiddenSingle.comparisonIndexes,
      scope: hiddenSingle.unit.scope,
    };
  }

  return {
    strategy: "No simple pattern found yet",
    tone: "neutral",
    reasoning: "No obvious simple pattern yet. Try checking another row, column, or box, or use Candidate Lens to compare where each number can still go.",
    candidates,
    selectedIndex,
    determinedValue: null,
    highlightIndexes: uniqueIndexes([selectedIndex, ...getRowIndexes(row), ...getColumnIndexes(column), ...boxIndexes]),
    candidateIndexes: [],
    scope: "box",
  };
}

function findHiddenSingle(board: SudokuGrid, selectedIndex: number, candidates: SudokuValue[]) {
  const units = getUnits(selectedIndex);

  for (const candidate of candidates) {
    for (const unit of units) {
      const comparisonIndexes = unit.indexes.filter(
        (index) => !board[index] && getCandidates(board, index).includes(candidate),
      );

      if (comparisonIndexes.length === 1 && comparisonIndexes[0] === selectedIndex) {
        return {
          strategy: hiddenSingleStrategy[unit.scope],
          unit,
          value: candidate,
          comparisonIndexes,
        };
      }
    }
  }

  return null;
}

const hiddenSingleStrategy: Record<Unit["scope"], CoachStrategy> = {
  row: "Hidden Single in row",
  column: "Hidden Single in column",
  box: "Hidden Single in box",
};

function getUnits(index: number): Unit[] {
  const row = getRow(index);
  const column = getColumn(index);

  return [
    {
      scope: "row",
      label: "row",
      indexes: getRowIndexes(row),
    },
    {
      scope: "column",
      label: "column",
      indexes: getColumnIndexes(column),
    },
    {
      scope: "box",
      label: "box",
      indexes: getBoxIndexes(index),
    },
  ];
}

function getRowIndexes(row: number) {
  return Array.from({ length: 9 }, (_, offset) => row * 9 + offset);
}

function getColumnIndexes(column: number) {
  return Array.from({ length: 9 }, (_, offset) => offset * 9 + column);
}

function getBoxIndexes(index: number) {
  const boxStart = getBoxStart(index);

  return Array.from({ length: 9 }, (_, offset) => {
    const rowOffset = Math.floor(offset / 3);
    const columnOffset = offset % 3;

    return boxStart + rowOffset * 9 + columnOffset;
  });
}

function getConflictPeers(board: SudokuGrid, selectedIndex: number, selectedValue: SudokuValue) {
  return getUnits(selectedIndex)
    .flatMap((unit) => unit.indexes)
    .filter((index) => index !== selectedIndex && board[index] === selectedValue);
}

function getEliminatingPeers(board: SudokuGrid, selectedIndex: number, determinedValue: SudokuValue) {
  return getUnits(selectedIndex)
    .flatMap((unit) => unit.indexes)
    .filter((index) => index !== selectedIndex && board[index] === determinedValue);
}

function uniqueIndexes(indexes: number[]) {
  return Array.from(new Set(indexes)).filter((index) => index >= 0 && index <= 80);
}
