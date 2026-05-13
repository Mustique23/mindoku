import type { CoachExplanation } from "@/lib/sudoku/coach";
import { getCandidates } from "@/lib/sudoku/candidates";
import type { SudokuDifficulty, SudokuGrid, SudokuValue } from "@/lib/sudoku/puzzles";
import { getBoxStart, getColumn, getRow } from "@/lib/sudoku/validator";
import type { GameMode, MistakeEvent } from "@/store/gameStore";

export type HybridCoachContext = {
  requestType: "cell" | "mistake";
  mode: GameMode;
  difficulty: SudokuDifficulty;
  selectedCell: {
    index: number | null;
    row: number | null;
    column: number | null;
    box: number | null;
    currentValue: SudokuValue | null;
    candidates: SudokuValue[];
  };
  deterministic: {
    strategy: CoachExplanation["strategy"];
    reasoning: string;
    determinedValue: SudokuValue | null;
    tone: CoachExplanation["tone"];
  };
  units?: {
    rowValues: Array<SudokuValue | null>;
    columnValues: Array<SudokuValue | null>;
    boxValues: Array<SudokuValue | null>;
  };
  mistake?: {
    attemptedValue: SudokuValue;
    correctValue: SudokuValue;
  };
  session: {
    mistakes: number;
    hintsUsed: number;
    brainSharpness?: number;
  };
  personalization?: {
    focusPlan?: string | null;
    trainingGoal?: string | null;
  };
};

export function createCellCoachContext({
  board,
  brainSharpness,
  deterministic,
  difficulty,
  focusPlan,
  hintsUsed,
  mistakes,
  mode,
  selectedIndex,
  trainingGoal,
}: {
  board: SudokuGrid;
  brainSharpness?: number;
  deterministic: CoachExplanation;
  difficulty: SudokuDifficulty;
  focusPlan?: string | null;
  hintsUsed: number;
  mistakes: number;
  mode: GameMode;
  selectedIndex: number | null;
  trainingGoal?: string | null;
}): HybridCoachContext {
  const selectedCell = getSelectedCellContext(board, selectedIndex, deterministic.candidates);

  return {
    requestType: "cell",
    mode,
    difficulty,
    selectedCell,
    deterministic: summarizeDeterministicExplanation(deterministic),
    units: selectedIndex === null ? undefined : getUnitValues(board, selectedIndex),
    session: {
      mistakes,
      hintsUsed,
      brainSharpness,
    },
    personalization: {
      focusPlan,
      trainingGoal,
    },
  };
}

export function createMistakeCoachContext({
  brainSharpness,
  deterministic,
  difficulty,
  event,
  focusPlan,
  hintsUsed,
  mistakes,
  trainingGoal,
}: {
  brainSharpness?: number;
  deterministic: CoachExplanation;
  difficulty: SudokuDifficulty;
  event: MistakeEvent;
  focusPlan?: string | null;
  hintsUsed: number;
  mistakes: number;
  trainingGoal?: string | null;
}): HybridCoachContext {
  return {
    requestType: "mistake",
    mode: event.mode,
    difficulty,
    selectedCell: {
      index: event.cellIndex,
      row: event.row,
      column: event.column,
      box: event.box,
      currentValue: null,
      candidates: deterministic.candidates,
    },
    deterministic: summarizeDeterministicExplanation(deterministic),
    mistake: {
      attemptedValue: event.attemptedNumber,
      correctValue: event.correctNumber,
    },
    session: {
      mistakes,
      hintsUsed,
      brainSharpness,
    },
    personalization: {
      focusPlan,
      trainingGoal,
    },
  };
}

function getSelectedCellContext(
  board: SudokuGrid,
  selectedIndex: number | null,
  deterministicCandidates: SudokuValue[],
): HybridCoachContext["selectedCell"] {
  if (selectedIndex === null) {
    return {
      index: null,
      row: null,
      column: null,
      box: null,
      currentValue: null,
      candidates: [],
    };
  }

  const currentValue = board[selectedIndex];

  return {
    index: selectedIndex,
    row: getRow(selectedIndex) + 1,
    column: getColumn(selectedIndex) + 1,
    box: getBoxNumber(selectedIndex),
    currentValue,
    candidates: currentValue ? deterministicCandidates : getCandidates(board, selectedIndex),
  };
}

function getUnitValues(board: SudokuGrid, index: number) {
  const row = getRow(index);
  const column = getColumn(index);
  const boxStart = getBoxStart(index);

  return {
    rowValues: Array.from({ length: 9 }, (_, offset) => board[row * 9 + offset]),
    columnValues: Array.from({ length: 9 }, (_, offset) => board[offset * 9 + column]),
    boxValues: Array.from({ length: 9 }, (_, offset) => {
      const rowOffset = Math.floor(offset / 3);
      const columnOffset = offset % 3;

      return board[boxStart + rowOffset * 9 + columnOffset];
    }),
  };
}

function getBoxNumber(index: number) {
  const row = getRow(index);
  const column = getColumn(index);

  return Math.floor(row / 3) * 3 + Math.floor(column / 3) + 1;
}

function summarizeDeterministicExplanation(explanation: CoachExplanation) {
  return {
    strategy: explanation.strategy,
    reasoning: explanation.reasoning,
    determinedValue: explanation.determinedValue,
    tone: explanation.tone,
  };
}
