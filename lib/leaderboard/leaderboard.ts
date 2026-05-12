import { getLocalDateKey } from "@/lib/daily/challenge";
import { getDailyResult, getDailyResults, getDailyStreak, type DailyResult } from "@/lib/daily/progress";
import {
  defaultCity,
  getDemoLeaderboardPlayers,
  getDemoSeed,
  type DemoLeaderboardPlayer,
} from "@/lib/leaderboard/demoData";
import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";

export type LeaderboardScope = "today" | "global" | "city";

export type LeaderboardEntry = {
  id: string;
  playerName: string;
  city: string;
  brainScore: number;
  time: number;
  accuracy: number;
  mistakes: number;
  hintsUsed: number;
  difficulty: SudokuDifficulty;
  streak: number;
  score: number;
  rank: number;
  isCurrentUser?: boolean;
};

export type LeaderboardViewModel = {
  dateKey: string;
  city: string;
  hasCompletedToday: boolean;
  latestUserResult: DailyResult | null;
  today: LeaderboardEntry[];
  global: LeaderboardEntry[];
  cityEntries: LeaderboardEntry[];
};

const difficultyBonus: Record<SudokuDifficulty, number> = {
  easy: 0,
  medium: 120,
  hard: 260,
  expert: 440,
};

export function getLeaderboardViewModel(dateKey = getLocalDateKey()): LeaderboardViewModel {
  const city = defaultCity;
  const todayResult = getDailyResult(dateKey);
  const latestUserResult = getLatestDailyResult();
  const streak = getDailyStreak();
  const demoToday = getDemoLeaderboardPlayers().map((player, index) =>
    createDemoEntry(player, dateKey, index, "today"),
  );
  const demoGlobal = getDemoLeaderboardPlayers().map((player, index) =>
    createDemoEntry(player, dateKey, index, "global"),
  );
  const todayUserEntry = todayResult
    ? createUserEntry(todayResult, streak.currentStreak || 1, city, "user-today")
    : null;
  const latestUserEntry = latestUserResult
    ? createUserEntry(latestUserResult, streak.currentStreak || 1, city, "user-global")
    : null;
  const today = rankEntries([...demoToday, ...(todayUserEntry ? [todayUserEntry] : [])]);
  const global = rankEntries([...demoGlobal, ...(latestUserEntry ? [latestUserEntry] : [])]);
  const cityEntries = rankEntries(
    [...demoToday.filter((entry) => entry.city === city), ...(todayUserEntry ? [todayUserEntry] : [])],
  );

  return {
    dateKey,
    city,
    hasCompletedToday: Boolean(todayResult),
    latestUserResult,
    today,
    global,
    cityEntries,
  };
}

export function calculateLeaderboardScore({
  brainScore,
  time,
  mistakes,
  hintsUsed,
  accuracy,
  difficulty,
}: {
  brainScore: number;
  time: number;
  mistakes: number;
  hintsUsed: number;
  accuracy: number;
  difficulty: SudokuDifficulty;
}) {
  return Math.round(
    brainScore * 1000 +
      accuracy * 110 +
      difficultyBonus[difficulty] -
      time * 1.8 -
      mistakes * 360 -
      hintsUsed * 240,
  );
}

function createDemoEntry(
  player: DemoLeaderboardPlayer,
  dateKey: string,
  index: number,
  scope: LeaderboardScope,
): Omit<LeaderboardEntry, "rank"> {
  const seed = getDemoSeed(`${dateKey}-${player.id}-${scope}`);
  const scoreShift = seededRange(seed, -3, 4);
  const timeShift = seededRange(seed >> 2, -42, 54);
  const accuracyShift = seededRange(seed >> 4, -2, 2);
  const mistakesShift = seededRange(seed >> 6, 0, 1);
  const hintsShift = seededRange(seed >> 8, 0, 1);
  const globalBoost = scope === "global" ? 2 + (index % 4) : 0;
  const brainScore = clamp(player.brainScoreBase + scoreShift + globalBoost, 40, 100);
  const time = Math.max(210, player.timeBase + timeShift - globalBoost * 12);
  const accuracy = clamp(player.accuracyBase + accuracyShift, 70, 100);
  const mistakes = Math.max(0, player.mistakesBase + mistakesShift - (globalBoost > 3 ? 1 : 0));
  const hintsUsed = Math.max(0, player.hintsBase + hintsShift - (globalBoost > 2 ? 1 : 0));
  const streak = Math.max(1, player.streakBase + (scope === "global" ? index % 5 : 0));

  return withScore({
    id: `${player.id}-${scope}`,
    playerName: player.playerName,
    city: player.city,
    brainScore,
    time,
    accuracy,
    mistakes,
    hintsUsed,
    difficulty: player.difficulty,
    streak,
  });
}

function createUserEntry(
  result: DailyResult,
  streak: number,
  city: string,
  id: string,
): Omit<LeaderboardEntry, "rank"> {
  return withScore({
    id,
    playerName: "You",
    city,
    brainScore: result.brainScore,
    time: result.time,
    accuracy: result.accuracy,
    mistakes: result.mistakes,
    hintsUsed: result.hintsUsed,
    difficulty: result.difficulty,
    streak,
    isCurrentUser: true,
  });
}

function withScore(entry: Omit<LeaderboardEntry, "score" | "rank">): Omit<LeaderboardEntry, "rank"> {
  return {
    ...entry,
    score: calculateLeaderboardScore(entry),
  };
}

function rankEntries(entries: Array<Omit<LeaderboardEntry, "rank">>): LeaderboardEntry[] {
  return [...entries]
    .sort((first, second) => second.score - first.score)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));
}

function getLatestDailyResult() {
  const results = Object.values(getDailyResults());

  if (results.length === 0) {
    return null;
  }

  return results.sort((first, second) => second.completedAt.localeCompare(first.completedAt))[0];
}

function seededRange(seed: number, min: number, max: number) {
  const range = max - min + 1;
  const normalized = Math.abs(seed) % range;

  return min + normalized;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
