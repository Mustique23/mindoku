export type SudokuValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SudokuCellValue = SudokuValue | null;
export type SudokuGrid = SudokuCellValue[];

export type SudokuPuzzle = {
  id: string;
  title: string;
  difficulty: "Easy" | "Focused" | "Hard";
  puzzle: string;
  solution: string;
};

export const starterPuzzle: SudokuPuzzle = {
  id: "mindoku-focus-001",
  title: "Focus Calibration",
  difficulty: "Focused",
  puzzle: "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
  solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
};

export function parseGrid(grid: string): SudokuGrid {
  if (grid.length !== 81) {
    throw new Error("Sudoku grid must contain 81 characters.");
  }

  return grid.split("").map((char) => {
    if (char === "0" || char === ".") {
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
