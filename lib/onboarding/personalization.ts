export const trainingGoalOptions = [
  "Focus",
  "Logical thinking",
  "Speed",
  "Patience",
  "Stop doomscrolling",
  "Competition",
] as const;

export const distractionWindowOptions = [
  "Morning",
  "Afternoon",
  "Evening",
  "Before studying/work",
  "After scrolling",
] as const;

export const dailyMinuteOptions = [5, 10, 15] as const;

export type TrainingGoal = (typeof trainingGoalOptions)[number];
export type DistractionWindow = (typeof distractionWindowOptions)[number];
export type DailyMinutes = (typeof dailyMinuteOptions)[number];

export type OnboardingAnswers = {
  trainingGoal: TrainingGoal;
  distractionWindow: DistractionWindow;
  dailyMinutes: DailyMinutes;
};

export type FocusPlanRecommendation = {
  planName: string;
  recommendedDifficulty: "Easy" | "Medium" | "Hard";
  recommendedDailyMinutes: DailyMinutes;
  trainingIntention: string;
};

export function getFocusPlanRecommendation({
  dailyMinutes,
  distractionWindow,
  trainingGoal,
}: OnboardingAnswers): FocusPlanRecommendation {
  if (dailyMinutes === 5) {
    return {
      planName: distractionWindow === "Morning" ? "Morning Sharpness Plan" : "7-day Focus Reset",
      recommendedDifficulty: "Easy",
      recommendedDailyMinutes: 5,
      trainingIntention:
        "Start with a short daily clarity rep so the ritual feels easy to repeat.",
    };
  }

  if (trainingGoal === "Speed" || trainingGoal === "Competition") {
    return {
      planName: "Competitive Clarity Track",
      recommendedDifficulty: "Hard",
      recommendedDailyMinutes: 10,
      trainingIntention:
        "Build faster pattern recognition while keeping mistakes under control.",
    };
  }

  if (trainingGoal === "Patience" || trainingGoal === "Logical thinking") {
    return {
      planName: "Calm Logic Builder",
      recommendedDifficulty: "Medium",
      recommendedDailyMinutes: 15,
      trainingIntention:
        "Slow the board down and strengthen deliberate, step-by-step reasoning.",
    };
  }

  return {
    planName:
      distractionWindow === "Morning" ? "Morning Sharpness Plan" : "7-day Focus Reset",
    recommendedDifficulty: "Medium",
    recommendedDailyMinutes: 10,
    trainingIntention:
      trainingGoal === "Stop doomscrolling"
        ? "Replace the scroll loop with a focused reset you can complete daily."
        : "Protect a calm daily focus block and make mental clarity measurable.",
  };
}

export function isTrainingGoal(value: string | null | undefined): value is TrainingGoal {
  return trainingGoalOptions.includes(value as TrainingGoal);
}

export function isDistractionWindow(
  value: string | null | undefined,
): value is DistractionWindow {
  return distractionWindowOptions.includes(value as DistractionWindow);
}

export function isDailyMinutes(value: number | null | undefined): value is DailyMinutes {
  return dailyMinuteOptions.includes(value as DailyMinutes);
}
