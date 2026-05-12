import { fallbackPuzzle, type SudokuDifficulty, type SudokuPuzzle } from "@/lib/sudoku/puzzles";

const dailyDifficulty: SudokuDifficulty = "medium";

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getDisplayDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function getTodayDailyPuzzle(dateKey = getLocalDateKey()): SudokuPuzzle {
  const seed = hashDateKey(dateKey);
  const shouldTranspose = seed % 2 === 0;
  const digitMap = createDigitMap(seed);
  const rowMap = createLineMap(seed + 17);
  const columnMap = createLineMap(seed + 41);
  const puzzle = transformGrid(fallbackPuzzle.puzzle, digitMap, rowMap, columnMap, shouldTranspose);
  const solution = transformGrid(
    fallbackPuzzle.solution,
    digitMap,
    rowMap,
    columnMap,
    shouldTranspose,
  );

  return {
    id: `mindoku-daily-${dateKey}`,
    title: "Today's Brain Challenge",
    difficulty: dailyDifficulty,
    puzzle,
    solution,
    source: "generated",
  };
}

function transformGrid(
  grid: string,
  digitMap: number[],
  rowMap: number[],
  columnMap: number[],
  shouldTranspose: boolean,
) {
  const transformed = Array.from({ length: 81 }, (_, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    const sourceRow = shouldTranspose ? columnMap[column] : rowMap[row];
    const sourceColumn = shouldTranspose ? rowMap[row] : columnMap[column];
    const sourceValue = grid[sourceRow * 9 + sourceColumn];

    if (sourceValue === "0" || sourceValue === "." || sourceValue === "-") {
      return "0";
    }

    return `${digitMap[Number(sourceValue) - 1]}`;
  });

  return transformed.join("");
}

function createDigitMap(seed: number) {
  return shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], seed);
}

function createLineMap(seed: number) {
  const bands = shuffle([0, 1, 2], seed);
  const rowsWithinBands = bands.flatMap((band, bandIndex) => {
    const rows = shuffle([0, 1, 2], seed + bandIndex * 11);

    return rows.map((row) => band * 3 + row);
  });

  return rowsWithinBands;
}

function shuffle<T>(items: T[], seed: number) {
  const result = [...items];
  const random = mulberry32(seed);

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function hashDateKey(dateKey: string) {
  return dateKey.split("").reduce((hash, char) => {
    return Math.imul(31, hash) + char.charCodeAt(0);
  }, 7);
}

function mulberry32(seed: number) {
  let value = seed;

  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);

    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}
