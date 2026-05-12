import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";

const difficultyConfig: Record<
  SudokuDifficulty,
  {
    targetSeconds: number;
    scoreAdjustment: number;
    xpMultiplier: number;
  }
> = {
  easy: {
    targetSeconds: 6 * 60,
    scoreAdjustment: -2,
    xpMultiplier: 0.8,
  },
  medium: {
    targetSeconds: 9 * 60,
    scoreAdjustment: 3,
    xpMultiplier: 1,
  },
  hard: {
    targetSeconds: 13 * 60,
    scoreAdjustment: 8,
    xpMultiplier: 1.25,
  },
  expert: {
    targetSeconds: 18 * 60,
    scoreAdjustment: 12,
    xpMultiplier: 1.5,
  },
};

export type BrainScoreInput = {
  difficulty: SudokuDifficulty;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  correctPlacements: number;
  candidateLensUses?: number;
};

export type BrainScoreBreakdown = {
  brainScore: number;
  accuracy: number;
  speedScore: number;
  disciplineScore: number;
  difficultyAdjustment: number;
  xpGained: number;
  fasterThanPercent: number;
};

export function calculateBrainScore({
  difficulty,
  elapsedSeconds,
  mistakes,
  hintsUsed,
  correctPlacements,
  candidateLensUses = 0,
}: BrainScoreInput): BrainScoreBreakdown {
  const config = difficultyConfig[difficulty];
  const attempts = Math.max(1, correctPlacements + mistakes);
  const accuracy = Math.round((correctPlacements / attempts) * 100);
  const speedRatio = config.targetSeconds / Math.max(30, elapsedSeconds || config.targetSeconds);
  const speedScore = clamp(Math.round(speedRatio * 82), 20, 100);
  const candidateLensPenalty = Math.min(6, candidateLensUses * 1);
  const disciplineScore = clamp(
    100 - mistakes * 10 - hintsUsed * 9 - candidateLensPenalty,
    0,
    100,
  );

  const rawScore =
    accuracy * 0.45 +
    speedScore * 0.3 +
    disciplineScore * 0.2 +
    config.scoreAdjustment;
  const brainScore = clamp(Math.round(rawScore), 0, 100);
  const xpGained = Math.max(10, Math.round((24 + brainScore * 0.72) * config.xpMultiplier));
  const fasterThanPercent = clamp(
    Math.round(brainScore * 0.72 + speedScore * 0.2 - mistakes * 3 - hintsUsed * 4),
    28,
    96,
  );

  return {
    brainScore,
    accuracy,
    speedScore,
    disciplineScore,
    difficultyAdjustment: config.scoreAdjustment,
    xpGained,
    fasterThanPercent,
  };
}

export function getBrainScoreExplanation() {
  return "Brain Sharpness weights accuracy (45%), solve speed against the difficulty target (30%), clean play with few mistakes and hints (20%), then applies a small difficulty adjustment. Candidate Lens usage has a TODO-ready penalty hook once tracking is added.";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
