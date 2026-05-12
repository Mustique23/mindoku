import type { SupabaseClient } from "@supabase/supabase-js";

import { getLocalDateKey } from "@/lib/daily/challenge";
import type { DailyResultRow } from "@/lib/leaderboard/dailyResults";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { difficultyOptions, type SudokuDifficulty } from "@/lib/sudoku/puzzles";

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
  today: LeaderboardEntry[];
  global: LeaderboardEntry[];
  cityEntries: LeaderboardEntry[];
  isAuthenticated: boolean;
};

const difficultyBonus: Record<SudokuDifficulty, number> = {
  easy: 0,
  medium: 120,
  hard: 260,
  expert: 440,
};

export async function getLeaderboardViewModel(
  dateKey = getLocalDateKey(),
): Promise<LeaderboardViewModel> {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    return emptyLeaderboardViewModel(dateKey, "Profile city", false);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return emptyLeaderboardViewModel(dateKey, "Sign in", false);
  }

  const profile = await getCurrentProfile(supabase, user.id);
  const city = profile?.city ?? "Choose city";
  const [todayRows, globalRows, cityRows] = await Promise.all([
    fetchTodayRows(supabase, dateKey),
    fetchGlobalRows(supabase),
    city === "Choose city" ? Promise.resolve([]) : fetchCityRows(supabase, city),
  ]);

  const today = rankEntries(todayRows.map((row) => createEntry(row, user.id)));
  const global = rankEntries(getBestRowsByUser(globalRows).map((row) => createEntry(row, user.id)));
  const cityEntries = rankEntries(cityRows.map((row) => createEntry(row, user.id)));

  return {
    dateKey,
    city,
    hasCompletedToday: todayRows.some((row) => row.user_id === user.id),
    today,
    global,
    cityEntries,
    isAuthenticated: true,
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

function createEntry(row: DailyResultRow, currentUserId: string): Omit<LeaderboardEntry, "rank"> {
  const isCurrentUser = row.user_id === currentUserId;

  return withScore({
    id: row.id,
    playerName: isCurrentUser ? "You" : `Mindoku ${row.user_id.slice(0, 4)}`,
    city: row.city,
    brainScore: row.brain_sharpness,
    time: row.solve_time_seconds,
    accuracy: row.accuracy,
    mistakes: row.mistakes,
    hintsUsed: row.hints_used,
    difficulty: normalizeDifficulty(row.difficulty),
    streak: row.streak,
    isCurrentUser,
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
    .sort(
      (first, second) =>
        second.brainScore - first.brainScore ||
        second.score - first.score ||
        first.time - second.time,
    )
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));
}

async function fetchTodayRows(supabase: SupabaseClient, dateKey: string) {
  const { data, error } = await supabase
    .from("daily_results")
    .select(dailyResultSelect)
    .eq("challenge_date", dateKey)
    .order("brain_sharpness", { ascending: false })
    .order("solve_time_seconds", { ascending: true })
    .limit(100)
    .returns<DailyResultRow[]>();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

async function fetchGlobalRows(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("daily_results")
    .select(dailyResultSelect)
    .order("brain_sharpness", { ascending: false })
    .order("solve_time_seconds", { ascending: true })
    .limit(500)
    .returns<DailyResultRow[]>();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

async function fetchCityRows(supabase: SupabaseClient, city: string) {
  const { data, error } = await supabase
    .from("daily_results")
    .select(dailyResultSelect)
    .eq("city", city)
    .order("brain_sharpness", { ascending: false })
    .order("solve_time_seconds", { ascending: true })
    .limit(100)
    .returns<DailyResultRow[]>();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

async function getCurrentProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("city")
    .eq("id", userId)
    .maybeSingle<{ city: string }>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

function getBestRowsByUser(rows: DailyResultRow[]) {
  const bestRows = new Map<string, DailyResultRow>();

  rows.forEach((row) => {
    const existingRow = bestRows.get(row.user_id);

    if (
      !existingRow ||
      row.brain_sharpness > existingRow.brain_sharpness ||
      (row.brain_sharpness === existingRow.brain_sharpness &&
        row.solve_time_seconds < existingRow.solve_time_seconds)
    ) {
      bestRows.set(row.user_id, row);
    }
  });

  return [...bestRows.values()];
}

function normalizeDifficulty(difficulty: string): SudokuDifficulty {
  if (difficultyOptions.includes(difficulty as SudokuDifficulty)) {
    return difficulty as SudokuDifficulty;
  }

  return "medium";
}

function emptyLeaderboardViewModel(
  dateKey: string,
  city: string,
  isAuthenticated: boolean,
): LeaderboardViewModel {
  return {
    dateKey,
    city,
    hasCompletedToday: false,
    today: [],
    global: [],
    cityEntries: [],
    isAuthenticated,
  };
}

const dailyResultSelect =
  "id, user_id, challenge_date, brain_sharpness, accuracy, solve_time_seconds, mistakes, hints_used, difficulty, streak, city, created_at";
