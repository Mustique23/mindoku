import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";

export type DailyResult = {
  date: string;
  puzzleId: string;
  time: number;
  mistakes: number;
  hintsUsed: number;
  brainScore: number;
  accuracy: number;
  difficulty: SudokuDifficulty;
  xpGained: number;
  fasterThanPercent: number;
  completedAt: string;
};

export type DailyStreak = {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
};

const resultsKey = "mindoku.dailyResults.v1";
const streakKey = "mindoku.dailyStreak.v1";

export function getDailyResult(date: string): DailyResult | null {
  return getDailyResults()[date] ?? null;
}

export function getDailyResults(): Record<string, DailyResult> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    return JSON.parse(window.localStorage.getItem(resultsKey) ?? "{}") as Record<
      string,
      DailyResult
    >;
  } catch {
    return {};
  }
}

export function getDailyStreak(): DailyStreak {
  if (typeof window === "undefined") {
    return emptyStreak();
  }

  try {
    return {
      ...emptyStreak(),
      ...(JSON.parse(window.localStorage.getItem(streakKey) ?? "{}") as Partial<DailyStreak>),
    };
  } catch {
    return emptyStreak();
  }
}

export function saveDailyResult(result: DailyResult) {
  if (typeof window === "undefined") {
    return getDailyStreak();
  }

  const results = getDailyResults();
  const existingResult = results[result.date];
  results[result.date] = existingResult ?? result;
  window.localStorage.setItem(resultsKey, JSON.stringify(results));

  const streak = updateDailyStreak(result.date, Boolean(existingResult));
  window.localStorage.setItem(streakKey, JSON.stringify(streak));

  return streak;
}

export function clearLocalDailyTestState(date: string) {
  if (typeof window === "undefined") {
    return;
  }

  const results = getDailyResults();
  delete results[date];

  if (Object.keys(results).length > 0) {
    window.localStorage.setItem(resultsKey, JSON.stringify(results));
  } else {
    window.localStorage.removeItem(resultsKey);
  }

  window.localStorage.removeItem(streakKey);
}

function updateDailyStreak(date: string, alreadyCompletedToday: boolean): DailyStreak {
  const current = getDailyStreak();

  if (alreadyCompletedToday || current.lastCompletedDate === date) {
    return current.lastCompletedDate
      ? current
      : {
          currentStreak: Math.max(1, current.currentStreak),
          bestStreak: Math.max(1, current.bestStreak),
          lastCompletedDate: date,
        };
  }

  const isConsecutive = current.lastCompletedDate === getPreviousDateKey(date);
  const currentStreak = isConsecutive ? current.currentStreak + 1 : 1;

  return {
    currentStreak,
    bestStreak: Math.max(current.bestStreak, currentStreak),
    lastCompletedDate: date,
  };
}

function getPreviousDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);

  const previousYear = date.getFullYear();
  const previousMonth = `${date.getMonth() + 1}`.padStart(2, "0");
  const previousDay = `${date.getDate()}`.padStart(2, "0");

  return `${previousYear}-${previousMonth}-${previousDay}`;
}

function emptyStreak(): DailyStreak {
  return {
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
  };
}
