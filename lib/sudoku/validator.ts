import type { SudokuCellValue, SudokuGrid, SudokuValue } from "@/lib/sudoku/puzzles";

export function getRow(index: number) {
  return Math.floor(index / 9);
}

export function getColumn(index: number) {
  return index % 9;
}

export function getBoxStart(index: number) {
  const row = getRow(index);
  const column = getColumn(index);

  return Math.floor(row / 3) * 27 + Math.floor(column / 3) * 3;
}

export function getPeerIndexes(index: number) {
  const row = getRow(index);
  const column = getColumn(index);
  const boxStart = getBoxStart(index);
  const peers = new Set<number>();

  for (let i = 0; i < 9; i += 1) {
    peers.add(row * 9 + i);
    peers.add(i * 9 + column);
  }

  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      peers.add(boxStart + r * 9 + c);
    }
  }

  peers.delete(index);

  return Array.from(peers);
}

export function isValidPlacement(board: SudokuGrid, index: number, value: SudokuValue) {
  return getPeerIndexes(index).every((peerIndex) => board[peerIndex] !== value);
}

export function getConflictingIndexes(board: SudokuGrid) {
  const conflicts = new Set<number>();

  board.forEach((value, index) => {
    if (!value) {
      return;
    }

    getPeerIndexes(index).forEach((peerIndex) => {
      if (board[peerIndex] === value) {
        conflicts.add(index);
        conflicts.add(peerIndex);
      }
    });
  });

  return conflicts;
}

export function isSolved(board: SudokuGrid, solution: SudokuGrid) {
  return board.every((value, index) => value !== null && value === solution[index]);
}

export function isFilled(value: SudokuCellValue): value is SudokuValue {
  return value !== null;
}
