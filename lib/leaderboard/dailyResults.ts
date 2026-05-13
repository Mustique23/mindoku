import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { DailyResult } from "@/lib/daily/progress";
import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";

export type DailyResultSaveStatus = {
  status: "saved" | "duplicate" | "skipped" | "error";
  message: string;
};

type ProfileIdentity = {
  city: string;
};

export type DailyResultRow = {
  id: string;
  user_id: string;
  challenge_date: string;
  brain_sharpness: number;
  accuracy: number;
  solve_time_seconds: number;
  mistakes: number;
  hints_used: number;
  difficulty: SudokuDifficulty;
  streak: number;
  city: string;
  created_at: string;
};

export async function saveDailyResultToSupabase(
  result: DailyResult,
  streak: number,
): Promise<DailyResultSaveStatus> {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    return {
      status: "skipped",
      message: "Supabase is not configured, so today stays local for now.",
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      status: "skipped",
      message: "Sign in to add your Daily Challenge result to the leaderboard.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("city")
    .eq("id", user.id)
    .maybeSingle<ProfileIdentity>();

  if (profileError || !profile?.city) {
    return {
      status: "skipped",
      message: "Create your profile city before joining the leaderboard.",
    };
  }

  const { data: existingResult, error: lookupError } = await supabase
    .from("daily_results")
    .select("id")
    .eq("user_id", user.id)
    .eq("challenge_date", result.date)
    .maybeSingle<{ id: string }>();

  if (lookupError) {
    return {
      status: "error",
      message: lookupError.message,
    };
  }

  if (existingResult) {
    return {
      status: "duplicate",
      message: "Today is already saved to the leaderboard.",
    };
  }

  const { error } = await supabase.from("daily_results").insert({
    user_id: user.id,
    challenge_date: result.date,
    brain_sharpness: result.brainScore,
    accuracy: result.accuracy,
    solve_time_seconds: result.time,
    mistakes: result.mistakes,
    hints_used: result.hintsUsed,
    difficulty: result.difficulty,
    streak,
    city: profile.city,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        status: "duplicate",
        message: "Today is already saved to the leaderboard.",
      };
    }

    return {
      status: "error",
      message: error.message,
    };
  }

  return {
    status: "saved",
    message: "Saved to today's leaderboard.",
  };
}

export async function hasDailyResultInSupabase(date: string): Promise<boolean> {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    return false;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return false;
  }

  const { data, error } = await supabase
    .from("daily_results")
    .select("id")
    .eq("user_id", user.id)
    .eq("challenge_date", date)
    .maybeSingle<{ id: string }>();

  if (error) {
    return false;
  }

  return Boolean(data);
}
