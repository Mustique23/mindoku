import type { SudokuGrid, SudokuValue } from "@/lib/sudoku/puzzles";
import { isValidPlacement } from "@/lib/sudoku/validator";

export const sudokuValues: SudokuValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function getCandidates(board: SudokuGrid, index: number) {
  if (board[index]) {
    return [];
  }

  return sudokuValues.filter((value) => isValidPlacement(board, index, value));
}
