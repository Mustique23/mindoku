import type { SupabaseClient } from "@supabase/supabase-js";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";
import type { GameMode, MistakeEvent } from "@/store/gameStore";

export type GameSessionSaveStatus = {
  status: "saved" | "duplicate" | "signed_out" | "skipped" | "error";
  message: string;
};

export type GameSessionInput = {
  mode: GameMode;
  puzzleId: string;
  challengeDate?: string | null;
  difficulty: SudokuDifficulty;
  brainSharpness: number;
  accuracy: number;
  solveTimeSeconds: number;
  mistakes: number;
  hintsUsed: number;
  xpGained: number;
  completedAt: string;
  mistakeEvents: MistakeEvent[];
};

export type GameSessionRow = {
  id: string;
  user_id: string;
  mode: GameMode;
  puzzle_key: string;
  puzzle_id?: string | null;
  challenge_date: string | null;
  difficulty: SudokuDifficulty;
  brain_sharpness: number;
  accuracy: number;
  solve_time_seconds: number;
  mistakes: number;
  hints_used: number;
  xp_gained: number;
  completed_at: string;
  mistake_events: MistakeEvent[];
  created_at: string;
};

export async function saveGameSessionToSupabase(
  session: GameSessionInput,
): Promise<GameSessionSaveStatus> {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    return {
      status: "skipped",
      message: "Sign in to save your training history once Supabase is configured.",
    };
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

  if (sessionError) {
    logGameSessionWarning("Could not read auth session before saving game session.", sessionError);
    return {
      status: "error",
      message: "Training history could not read your sign-in session. Please try again.",
    };
  }

  const user = sessionData.session?.user ?? null;

  if (!user) {
    return {
      status: "signed_out",
      message: "Sign in to save your training history.",
    };
  }

  if (session.mode === "daily" && session.challengeDate) {
    const { data: existingDailySession, error: duplicateLookupError } = await supabase
      .from("game_sessions")
      .select("id")
      .eq("user_id", user.id)
      .eq("challenge_date", session.challengeDate)
      .eq("mode", "daily")
      .maybeSingle<{ id: string }>();

    if (duplicateLookupError) {
      logGameSessionWarning(
        "Could not check for an existing daily game session before insert.",
        duplicateLookupError,
      );
    }

    if (existingDailySession) {
      return {
        status: "duplicate",
        message: "Today is already saved to your training history.",
      };
    }
  }

  const { error } = await supabase.from("game_sessions").insert({
    user_id: user.id,
    mode: session.mode,
    puzzle_key: session.puzzleId,
    challenge_date: session.challengeDate ?? null,
    difficulty: session.difficulty,
    brain_sharpness: session.brainSharpness,
    accuracy: session.accuracy,
    solve_time_seconds: session.solveTimeSeconds,
    mistakes: session.mistakes,
    hints_used: session.hintsUsed,
    xp_gained: session.xpGained,
    completed_at: session.completedAt,
    mistake_events: session.mistakeEvents,
  });

  if (error) {
    logGameSessionWarning("Could not insert game session.", error);

    if (error.code === "23505") {
      return {
        status: "duplicate",
        message: "This session is already saved to your training history.",
      };
    }

    if (error.code === "23503") {
      return {
        status: "error",
        message: "Create your Mindoku profile before saving your training history.",
      };
    }

    if (error.code === "42P01") {
      return {
        status: "error",
        message: "Run supabase/game_sessions.sql to enable training history.",
      };
    }

    return {
      status: "error",
      message: "Training history could not be saved. Your local result is still available.",
    };
  }

  return {
    status: "saved",
    message: "Training history saved to your clarity record.",
  };
}

export async function getGameSessionsForUser(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("game_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false })
    .limit(60);

  if (error) {
    logGameSessionWarning("Could not load game sessions.", error);

    return {
      sessions: [],
      error: "Training history is temporarily unavailable. Your profile is still safe.",
    };
  }

  return {
    sessions: normalizeGameSessionRows(data ?? []),
    error: null,
  };
}

function normalizeGameSessionRows(rows: unknown[]): GameSessionRow[] {
  return rows
    .map((row) => row as Partial<GameSessionRow>)
    .filter((row): row is GameSessionRow =>
      Boolean(row.id && row.user_id && (row.puzzle_key || row.puzzle_id)),
    )
    .map((row) => ({
      id: row.id,
      user_id: row.user_id,
      mode: row.mode === "daily" ? "daily" : "play",
      puzzle_key: row.puzzle_key ?? row.puzzle_id ?? "legacy-session",
      puzzle_id: row.puzzle_id ?? null,
      challenge_date: row.challenge_date ?? null,
      difficulty: row.difficulty ?? "medium",
      brain_sharpness: Number(row.brain_sharpness ?? 0),
      accuracy: Number(row.accuracy ?? 0),
      solve_time_seconds: Number(row.solve_time_seconds ?? 0),
      mistakes: Number(row.mistakes ?? 0),
      hints_used: Number(row.hints_used ?? 0),
      xp_gained: Number(row.xp_gained ?? 0),
      completed_at: row.completed_at ?? row.created_at ?? new Date().toISOString(),
      mistake_events: Array.isArray(row.mistake_events) ? row.mistake_events : [],
      created_at: row.created_at ?? row.completed_at ?? new Date().toISOString(),
    }));
}

function logGameSessionWarning(message: string, error: { code?: string; message?: string }) {
  if (typeof console === "undefined") {
    return;
  }

  console.warn(`[Mindoku] ${message}`, {
    code: error.code,
    message: error.message,
  });
}
