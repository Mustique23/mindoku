import type { GameSessionRow } from "@/lib/supabase/gameSessions";
import type { MindokuProfile } from "@/lib/supabase/profile";

export type CognitiveIdentityReport = {
  identityName: string;
  identitySummary: string;
  clarityScore: number;
  weeklySessions: number;
  weeklyAverageBrainSharpness: number;
  weeklyAccuracy: number;
  weeklyMinutes: number;
  focusConsistency: string;
  brainSharpnessDelta: number;
  accuracyDelta: number;
  bestCognitiveWindow: string;
  recurringPattern: string;
  trainingEdge: string;
  nextPlan: string;
  planAlignment: string;
  weeklyTrend: Array<{
    day: string;
    score: number;
  }>;
  insights: string[];
};

type ReportWindow = {
  averageAccuracy: number;
  averageBrainSharpness: number;
  sessions: GameSessionRow[];
};

const emptyTrend = ["M", "T", "W", "T", "F", "S", "S"].map((day) => ({
  day,
  score: 0,
}));

export function createCognitiveIdentityReport(
  profile: MindokuProfile,
  sessions: GameSessionRow[],
): CognitiveIdentityReport {
  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime(),
  );
  const weeklyWindow = getWindow(sortedSessions, 7);
  const previousWindow = getWindow(sortedSessions, 14, 7);
  const clarityScore = getClarityScore(profile, weeklyWindow, sortedSessions);
  const recurringPattern = getRecurringPattern(weeklyWindow.sessions);
  const bestCognitiveWindow = getBestCognitiveWindow(sortedSessions);
  const identityName = getIdentityName(profile, weeklyWindow, sortedSessions);
  const trainingEdge = getTrainingEdge(profile, recurringPattern, weeklyWindow);
  const nextPlan = getNextPlan(profile, recurringPattern, weeklyWindow);
  const weeklySessions = weeklyWindow.sessions.length;
  const weeklyMinutes = Math.round(
    weeklyWindow.sessions.reduce((total, session) => total + session.solve_time_seconds, 0) / 60,
  );
  const focusConsistency = `${weeklySessions} of 7 days`;
  const brainSharpnessDelta =
    previousWindow.sessions.length > 0
      ? weeklyWindow.averageBrainSharpness - previousWindow.averageBrainSharpness
      : 0;
  const accuracyDelta =
    previousWindow.sessions.length > 0 ? weeklyWindow.averageAccuracy - previousWindow.averageAccuracy : 0;
  const weeklyTrend = getWeeklyTrend(weeklyWindow.sessions);
  const planAlignment = getPlanAlignment(profile, weeklyWindow);

  return {
    identityName,
    identitySummary: getIdentitySummary(profile, identityName, clarityScore),
    clarityScore,
    weeklySessions,
    weeklyAverageBrainSharpness: weeklyWindow.averageBrainSharpness,
    weeklyAccuracy: weeklyWindow.averageAccuracy,
    weeklyMinutes,
    focusConsistency,
    brainSharpnessDelta,
    accuracyDelta,
    bestCognitiveWindow,
    recurringPattern,
    trainingEdge,
    nextPlan,
    planAlignment,
    weeklyTrend,
    insights: getInsights({
      bestCognitiveWindow,
      brainSharpnessDelta,
      nextPlan,
      planAlignment,
      recurringPattern,
      weeklySessions,
    }),
  };
}

function getWindow(sessions: GameSessionRow[], days: number, offsetDays = 0): ReportWindow {
  const end = startOfToday();
  end.setDate(end.getDate() - offsetDays + 1);
  const start = new Date(end);
  start.setDate(start.getDate() - days);

  const windowSessions = sessions.filter((session) => {
    const completedAt = new Date(session.completed_at);
    return completedAt >= start && completedAt < end;
  });

  return {
    averageAccuracy: average(windowSessions.map((session) => session.accuracy)),
    averageBrainSharpness: average(windowSessions.map((session) => session.brain_sharpness)),
    sessions: windowSessions,
  };
}

function getClarityScore(
  profile: MindokuProfile,
  weeklyWindow: ReportWindow,
  allSessions: GameSessionRow[],
) {
  if (weeklyWindow.sessions.length === 0) {
    return profile.onboarding_completed ? 42 : 32;
  }

  const consistencyScore = Math.min(100, weeklyWindow.sessions.length * 14);
  const cleanPlayScore = Math.max(
    0,
    100 - average(weeklyWindow.sessions.map((session) => session.mistakes)) * 14,
  );
  const planBonus = profile.focus_plan ? 4 : 0;
  const historyBonus = Math.min(6, allSessions.length);

  return clamp(
    Math.round(
      weeklyWindow.averageBrainSharpness * 0.48 +
        weeklyWindow.averageAccuracy * 0.24 +
        consistencyScore * 0.16 +
        cleanPlayScore * 0.12 +
        planBonus +
        historyBonus,
    ),
    0,
    100,
  );
}

function getIdentityName(
  profile: MindokuProfile,
  weeklyWindow: ReportWindow,
  sessions: GameSessionRow[],
) {
  const averageMistakes = average(weeklyWindow.sessions.map((session) => session.mistakes));
  const averageHints = average(weeklyWindow.sessions.map((session) => session.hints_used));

  if (profile.training_goal === "Competition" || profile.training_goal === "Speed") {
    return "Competitive Pattern Reader";
  }

  if (profile.training_goal === "Patience" || averageHints === 0) {
    return "Independent Logic Builder";
  }

  if (profile.training_goal === "Stop doomscrolling" || profile.training_goal === "Focus") {
    return "Focus Reset Practitioner";
  }

  if (averageMistakes >= 3) {
    return "Fast Starter, Calm Finisher";
  }

  if (sessions.length === 0) {
    return "Clarity Beginner";
  }

  return "Balanced Clarity Trainer";
}

function getIdentitySummary(profile: MindokuProfile, identityName: string, clarityScore: number) {
  const plan = profile.focus_plan ?? "daily clarity plan";

  if (clarityScore >= 82) {
    return `${identityName}: your ${plan} is producing a strong, repeatable focus signal.`;
  }

  if (clarityScore >= 60) {
    return `${identityName}: your ${plan} is building consistency, with one clear edge to train next.`;
  }

  return `${identityName}: your ${plan} is ready. A few more sessions will make the pattern more precise.`;
}

function getRecurringPattern(sessions: GameSessionRow[]) {
  if (sessions.length === 0) {
    return "Not enough sessions yet";
  }

  const averageMistakes = average(sessions.map((session) => session.mistakes));
  const averageHints = average(sessions.map((session) => session.hints_used));
  const fastLowAccuracySessions = sessions.filter(
    (session) => session.solve_time_seconds < 540 && session.accuracy < 88,
  );

  if (averageMistakes >= 3) {
    return "Rushing after uncertainty";
  }

  if (averageHints >= 2) {
    return "Leaning on hints under pressure";
  }

  if (fastLowAccuracySessions.length >= 2) {
    return "Speed before verification";
  }

  if (averageMistakes <= 1 && averageHints === 0) {
    return "Clean independent reasoning";
  }

  return "Stable focus with small verification gaps";
}

function getBestCognitiveWindow(sessions: GameSessionRow[]) {
  if (sessions.length === 0) {
    return "Not measured yet";
  }

  const windows = {
    Afternoon: sessions.filter((session) => getHour(session.completed_at) >= 12 && getHour(session.completed_at) < 17),
    Evening: sessions.filter((session) => getHour(session.completed_at) >= 17),
    Morning: sessions.filter((session) => getHour(session.completed_at) < 12),
  };

  const [windowName] = Object.entries(windows).sort(
    (a, b) => average(b[1].map((session) => session.brain_sharpness)) - average(a[1].map((session) => session.brain_sharpness)),
  )[0];

  return `${windowName} clarity`;
}

function getTrainingEdge(
  profile: MindokuProfile,
  recurringPattern: string,
  weeklyWindow: ReportWindow,
) {
  if (weeklyWindow.sessions.length === 0) {
    return "Complete two sessions this week so Mindoku can identify your first real pattern.";
  }

  if (recurringPattern === "Rushing after uncertainty") {
    return "Pause after the first doubt, then scan row, column, and box before placing.";
  }

  if (recurringPattern === "Leaning on hints under pressure") {
    return "Delay hints for one full scan cycle to strengthen independent reasoning.";
  }

  if (profile.training_goal === "Speed" || profile.training_goal === "Competition") {
    return "Keep speed, but add a final verification pass before committing risky cells.";
  }

  return "Protect the same daily window and keep the first five minutes distraction-free.";
}

function getNextPlan(
  profile: MindokuProfile,
  recurringPattern: string,
  weeklyWindow: ReportWindow,
) {
  if (weeklyWindow.sessions.length === 0) {
    return profile.focus_plan ?? "7-day Focus Reset";
  }

  if (recurringPattern === "Rushing after uncertainty") {
    return "Slow First Scan";
  }

  if (recurringPattern === "Leaning on hints under pressure") {
    return "No-Hint Discipline Track";
  }

  if (profile.training_goal === "Competition") {
    return "Competitive Clarity Track";
  }

  return profile.focus_plan ?? "Calm Logic Builder";
}

function getWeeklyTrend(sessions: GameSessionRow[]) {
  if (sessions.length === 0) {
    return emptyTrend;
  }

  const trendStart = startOfToday();
  trendStart.setDate(trendStart.getDate() - 6);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(trendStart);
    day.setDate(trendStart.getDate() + index);
    const dateKey = toDateKey(day);
    const daySessions = sessions.filter(
      (session) => toDateKey(new Date(session.completed_at)) === dateKey,
    );

    return {
      day: ["S", "M", "T", "W", "T", "F", "S"][day.getDay()],
      score: average(daySessions.map((session) => session.brain_sharpness)),
    };
  });
}

function getPlanAlignment(profile: MindokuProfile, weeklyWindow: ReportWindow) {
  if (!profile.focus_plan) {
    return "Personalize your plan to improve report precision.";
  }

  if (weeklyWindow.sessions.length === 0) {
    return `${profile.focus_plan} is ready for your first recorded session.`;
  }

  if (weeklyWindow.sessions.length >= 5) {
    return `${profile.focus_plan} is active and consistent this week.`;
  }

  return `${profile.focus_plan} needs ${Math.max(1, 5 - weeklyWindow.sessions.length)} more sessions for a stronger weekly read.`;
}

function getInsights({
  bestCognitiveWindow,
  brainSharpnessDelta,
  nextPlan,
  planAlignment,
  recurringPattern,
  weeklySessions,
}: {
  bestCognitiveWindow: string;
  brainSharpnessDelta: number;
  nextPlan: string;
  planAlignment: string;
  recurringPattern: string;
  weeklySessions: number;
}) {
  if (weeklySessions === 0) {
    return [
      "Your onboarding plan is saved. Complete a Daily Challenge to start the report.",
      "Mindoku needs a few sessions before it can distinguish habit from noise.",
      planAlignment,
    ];
  }

  return [
    brainSharpnessDelta >= 0
      ? `Brain Sharpness is ${brainSharpnessDelta} points above your previous window.`
      : `Brain Sharpness is ${Math.abs(brainSharpnessDelta)} points below your previous window, so recovery is the next focus.`,
    `${bestCognitiveWindow} is currently your strongest training window.`,
    `${recurringPattern} points toward ${nextPlan} as the next useful plan.`,
  ];
}

function getHour(value: string) {
  return new Date(value).getHours();
}

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
