import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";
import type { GameMode } from "@/store/gameStore";

type SessionInsightInput = {
  accuracy: number;
  brainScore: number;
  difficulty: SudokuDifficulty;
  elapsedSeconds: number;
  focusPlan?: string | null;
  hintsUsed: number;
  mistakes: number;
  mode: GameMode;
  streak?: number;
  trainingGoal?: string | null;
};

const difficultyTargetSeconds: Record<SudokuDifficulty, number> = {
  easy: 6 * 60,
  medium: 9 * 60,
  hard: 13 * 60,
  expert: 18 * 60,
};

export function getSessionTitle(brainScore: number) {
  if (brainScore >= 90) {
    return "Elite clarity";
  }

  if (brainScore >= 78) {
    return "Sharp session";
  }

  if (brainScore >= 62) {
    return "Solid training";
  }

  return "Room to sharpen";
}

export function getSessionPerformanceInsight({
  accuracy,
  difficulty,
  elapsedSeconds,
  hintsUsed,
  mistakes,
  mode,
}: SessionInsightInput) {
  if (mistakes >= 3) {
    return "You rushed after uncertainty. Slow scans will raise your clarity.";
  }

  if (accuracy >= 95) {
    return "Your precision was strong today.";
  }

  if (hintsUsed === 0) {
    return "Strong independent reasoning.";
  }

  if (elapsedSeconds <= difficultyTargetSeconds[difficulty] * 0.72) {
    return "Fast pattern recognition.";
  }

  if (mode === "daily") {
    return "Today's clarity ritual is complete.";
  }

  return "You completed a focused reasoning rep. That consistency is the training.";
}

export function getFocusInsight(input: SessionInsightInput) {
  const { focusPlan, hintsUsed, mistakes, mode, streak, trainingGoal } = input;
  const plan = focusPlan?.trim();

  if (plan?.includes("Competitive Clarity") && mistakes >= 2) {
    return `${plan} favors speed, but today's mistakes suggest slowing the first scan.`;
  }

  if ((plan?.includes("No-Hint") || trainingGoal === "Patience") && hintsUsed === 0) {
    return `${plan ?? "Your discipline plan"} is working: you solved without relying on hints.`;
  }

  if ((plan?.includes("Focus Reset") || trainingGoal === "Focus") && mode === "daily") {
    return `${plan ?? "Your Focus Reset ritual"} is complete. Come back tomorrow to protect the streak.`;
  }

  if (mistakes >= 3) {
    return "Today's edge is patience: pause after uncertainty, then scan row, column, and box before placing.";
  }

  if (hintsUsed === 0) {
    return "You relied on your own reasoning. Keep that independence as the baseline for tomorrow.";
  }

  if (mode === "daily") {
    return `Daily ritual complete${streak ? ` with a ${streak}-day streak` : ""}. Tomorrow keeps the clarity loop alive.`;
  }

  return "This Focus Mode session gives you a clean read on speed, accuracy, and reasoning discipline.";
}

export function getProgressionSaveCopy(status?: string | null) {
  if (status === "saved" || status === "duplicate") {
    return "Saved to your clarity record";
  }

  if (status === "signed_out" || status === "skipped") {
    return "Sign in to save your clarity record";
  }

  if (status === "error") {
    return "Your local result is safe. Clarity record sync can be retried later.";
  }

  return "Saving clarity record...";
}
