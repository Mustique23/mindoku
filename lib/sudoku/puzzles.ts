import { getSudoku } from "sudoku-gen";

export type SudokuValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SudokuCellValue = SudokuValue | null;
export type SudokuGrid = SudokuCellValue[];
export type SudokuDifficulty = "easy" | "medium" | "hard" | "expert";

export type SudokuPuzzle = {
  id: string;
  title: string;
  difficulty: SudokuDifficulty;
  puzzle: string;
  solution: string;
  source: "generated" | "fallback";
};

export const difficultyOptions: SudokuDifficulty[] = ["easy", "medium", "hard", "expert"];

export const fallbackPuzzle: SudokuPuzzle = {
  id: "mindoku-fallback-001",
  title: "Focus Calibration",
  difficulty: "medium",
  puzzle: "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
  solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  source: "fallback",
};

export function parseGrid(grid: string): SudokuGrid {
  if (grid.length !== 81) {
    throw new Error("Sudoku grid must contain 81 characters.");
  }

  return grid.split("").map((char) => {
    if (char === "0" || char === "." || char === "-") {
      return null;
    }

    const value = Number(char);

    if (value < 1 || value > 9) {
      throw new Error("Sudoku grid can only contain digits 1-9, 0, or dots.");
    }

    return value as SudokuValue;
  });
}

export function getGivenCells(puzzle: SudokuPuzzle): boolean[] {
  return parseGrid(puzzle.puzzle).map((value) => value !== null);
}

export function generateSudokuPuzzle(difficulty: SudokuDifficulty): SudokuPuzzle {
  try {
    const generated = getSudoku(difficulty);
    const puzzle: SudokuPuzzle = {
      id: `mindoku-${difficulty}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: `${titleCase(difficulty)} Focus`,
      difficulty,
      puzzle: normalizePuzzleString(generated.puzzle),
      solution: generated.solution,
      source: "generated",
    };

    if (isValidPuzzle(puzzle)) {
      return puzzle;
    }
  } catch {
    return fallbackPuzzle;
  }

  return fallbackPuzzle;
}

export function getDifficultyLabel(difficulty: SudokuDifficulty) {
  return titleCase(difficulty);
}

function normalizePuzzleString(puzzle: string) {
  return puzzle.replaceAll("-", "0");
}

function titleCase(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

function isValidPuzzle(puzzle: SudokuPuzzle) {
  const puzzleGrid = parseGrid(puzzle.puzzle);
  const solutionGrid = parseGrid(puzzle.solution);
  const solutionIsFilled = solutionGrid.every((value) => value !== null);
  const givensMatchSolution = puzzleGrid.every(
    (value, index) => value === null || value === solutionGrid[index],
  );

  return (
    solutionIsFilled &&
    givensMatchSolution &&
    !hasSudokuConflicts(puzzleGrid) &&
    !hasSudokuConflicts(solutionGrid)
  );
}

function hasSudokuConflicts(grid: SudokuGrid) {
  for (let index = 0; index < grid.length; index += 1) {
    const value = grid[index];

    if (!value) {
      continue;
    }

    const row = Math.floor(index / 9);
    const column = index % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxColumn = Math.floor(column / 3) * 3;

    for (let peer = 0; peer < 9; peer += 1) {
      const rowPeer = row * 9 + peer;
      const columnPeer = peer * 9 + column;

      if (rowPeer !== index && grid[rowPeer] === value) {
        return true;
      }

      if (columnPeer !== index && grid[columnPeer] === value) {
        return true;
      }
    }

    for (let rowOffset = 0; rowOffset < 3; rowOffset += 1) {
      for (let columnOffset = 0; columnOffset < 3; columnOffset += 1) {
        const boxPeer = (boxRow + rowOffset) * 9 + boxColumn + columnOffset;

        if (boxPeer !== index && grid[boxPeer] === value) {
          return true;
        }
      }
    }
  }

  return false;
}
