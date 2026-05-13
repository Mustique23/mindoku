"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Brain,
  CalendarCheck,
  Flame,
  Gauge,
  Timer,
  Trophy,
  TriangleAlert,
} from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { GameControls } from "@/components/game/GameControls";
import { GameAssistantPanel } from "@/components/game/GameAssistantPanel";
import { GameCockpitLayout } from "@/components/game/GameCockpitLayout";
import { GameResultModal } from "@/components/game/GameResultModal";
import { GameTimer, formatTime } from "@/components/game/GameTimer";
import { GameStatusBar } from "@/components/game/GameStatusBar";
import { NumberPad } from "@/components/game/NumberPad";
import { PremiumEnvironmentSelector } from "@/components/premium/PremiumEnvironmentSelector";
import { SudokuBoard } from "@/components/game/SudokuBoard";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/ui/shell";
import { StreakPill } from "@/components/ui/streak-pill";
import { createCellCoachContext } from "@/lib/ai/coachContext";
import {
  getAiCoachUsageStatus,
  requestAiCoachWithUsage,
  type AiCoachUsageStatus,
} from "@/lib/ai/coachUsage";
import { getDisplayDate, getLocalDateKey, getTodayDailyPuzzle } from "@/lib/daily/challenge";
import {
  clearLocalDailyTestState,
  getDailyResult,
  getDailyStreak,
  saveDailyResult,
  type DailyResult,
  type DailyStreak,
} from "@/lib/daily/progress";
import {
  hasDailyResultInSupabase,
  saveDailyResultToSupabase,
  type DailyResultSaveStatus,
} from "@/lib/leaderboard/dailyResults";
import { calculateBrainScore } from "@/lib/scoring/brainScore";
import { cardReveal, pageReveal } from "@/lib/motion/presets";
import { usePremiumEnvironment } from "@/lib/premium/usePremiumEnvironment";
import { getBrainSharpnessResultCopy } from "@/lib/scoring/resultCopy";
import {
  getFocusInsight,
  getProgressionSaveCopy,
  getSessionTitle,
} from "@/lib/scoring/sessionInsights";
import {
  getCurrentProfilePersonalization,
  type ProfilePersonalization,
} from "@/lib/supabase/personalization";
import {
  saveGameSessionToSupabase,
  type GameSessionSaveStatus,
} from "@/lib/supabase/gameSessions";
import { getCandidates } from "@/lib/sudoku/candidates";
import { explainSelectedCell, type CoachExplanation } from "@/lib/sudoku/coach";
import { getDifficultyLabel, type SudokuDifficulty } from "@/lib/sudoku/puzzles";
import { useGameStore } from "@/store/gameStore";

export function DailyChallenge() {
  const router = useRouter();
  const hasSavedResult = useRef(false);
  const hasSyncedStoredResult = useRef(false);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const displayDate = dateKey ? getDisplayDate(dateKey) : "Daily Challenge";
  const dailyPuzzle = useMemo(() => (dateKey ? getTodayDailyPuzzle(dateKey) : null), [dateKey]);
  const [completedResult, setCompletedResult] = useState<DailyResult | null>(null);
  const [streak, setStreak] = useState<DailyStreak>({
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
  });
  const [showResult, setShowResult] = useState(false);
  const [leaderboardStatus, setLeaderboardStatus] = useState<DailyResultSaveStatus | null>(null);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [hasServerDailyResult, setHasServerDailyResult] = useState(false);
  const [personalization, setPersonalization] = useState<ProfilePersonalization | null>(null);
  const [aiCoachState, setAiCoachState] = useState<{
    error: string | null;
    isLoading: boolean;
    message: string | null;
  }>({
    error: null,
    isLoading: false,
    message: null,
  });
  const [aiCoachUsage, setAiCoachUsage] = useState<AiCoachUsageStatus>(() =>
    getAiCoachUsageStatus(false),
  );
  const [isCoachUpgradeOpen, setIsCoachUpgradeOpen] = useState(false);

  const {
    currentPuzzle,
    board,
    solution,
    givenCells,
    selectedIndex,
    mistakes,
    mistakeEvents,
    hintsUsed,
    elapsedSeconds,
    isComplete,
    loadPuzzle,
    resetGame,
    selectCell,
    setMode,
    useHint,
  } = useGameStore();
  const [coachState, setCoachState] = useState<{
    boardKey: string;
    explanation: CoachExplanation;
    puzzleId: string;
  } | null>(null);
  const [sessionSaveStatus, setSessionSaveStatus] = useState<GameSessionSaveStatus | null>(null);

  useEffect(() => {
    window.queueMicrotask(() => {
      setDateKey(getLocalDateKey());
    });
  }, []);

  useEffect(() => {
    if (!dateKey || !dailyPuzzle) {
      return;
    }

    setMode("daily");
    window.queueMicrotask(() => {
      const todayResult = getDailyResult(dateKey);
      setCompletedResult(todayResult);
      setStreak(getDailyStreak());

      if (!todayResult) {
        loadPuzzle(dailyPuzzle);
      }
    });
  }, [dailyPuzzle, dateKey, loadPuzzle, setMode]);

  useEffect(() => {
    window.queueMicrotask(() => {
      setIsDebugMode(new URLSearchParams(window.location.search).get("debug") === "1");
    });
  }, []);

  useEffect(() => {
    if (!isDebugMode) {
      return;
    }

    if (!dateKey) {
      return;
    }

    void hasDailyResultInSupabase(dateKey).then(setHasServerDailyResult);
  }, [dateKey, isDebugMode]);

  useEffect(() => {
    void getCurrentProfilePersonalization().then(setPersonalization);
  }, []);

  const filledCells = board.filter(Boolean).length;
  const givenCount = givenCells.filter(Boolean).length;
  const correctPlacements = Math.max(1, filledCells - givenCount);
  const result = calculateBrainScore({
    difficulty: dailyPuzzle?.difficulty ?? "medium",
    elapsedSeconds,
    mistakes,
    hintsUsed,
    correctPlacements,
  });
  const selectedCellValue = selectedIndex === null ? null : board[selectedIndex];
  const isPro = personalization?.isPro ?? false;
  const { selectedEnvironment } = usePremiumEnvironment(isPro);
  const aiCoachUsageLabel = personalization?.isPro
    ? getAiCoachUsageStatus(true).label
    : aiCoachUsage.label;
  const boardKey = useMemo(() => createBoardKey(board), [board]);
  const coachExplanation =
    coachState?.boardKey === boardKey &&
    coachState.puzzleId === currentPuzzle.id &&
    coachState.explanation.selectedIndex === selectedIndex
      ? coachState.explanation
      : null;
  const selectedCandidates = useMemo(() => {
    if (selectedIndex === null || board[selectedIndex]) {
      return [];
    }

    return getCandidates(board, selectedIndex);
  }, [board, selectedIndex]);

  function handleExplainSelectedCell() {
    const explanation = explainSelectedCell(board, solution, selectedIndex);

    setCoachState({
      boardKey,
      explanation,
      puzzleId: currentPuzzle.id,
    });

    return explanation;
  }

  async function handleAskAiCoach() {
    if (selectedIndex === null || isComplete || !dailyPuzzle) {
      return;
    }

    const explanation = handleExplainSelectedCell();
    const isPro = personalization?.isPro ?? false;
    const context = createCellCoachContext({
      board,
      brainSharpness: result.brainScore,
      deterministic: explanation,
      difficulty: dailyPuzzle.difficulty,
      focusPlan: personalization?.focusPlan,
      hintsUsed,
      mistakes,
      mode: "daily",
      selectedIndex,
      trainingGoal: personalization?.trainingGoal,
    });

    setAiCoachState({ error: null, isLoading: true, message: null });

    const response = await requestAiCoachWithUsage({
      context,
      isPro,
    });

    setAiCoachUsage(response.usage);

    if (response.status === "limited") {
      setAiCoachState({ error: null, isLoading: false, message: null });
      setIsCoachUpgradeOpen(true);
      return;
    }

    if (response.status === "fallback") {
      setAiCoachState({ error: response.error, isLoading: false, message: null });
      return;
    }

    setAiCoachState({ error: null, isLoading: false, message: response.message });
  }

  function handleResetLocalDailyTestState() {
    if (!dateKey || !dailyPuzzle) {
      return;
    }

    clearLocalDailyTestState(dateKey);
    hasSavedResult.current = false;
    hasSyncedStoredResult.current = false;
    setCompletedResult(null);
    setShowResult(false);
    setLeaderboardStatus(null);
    setSessionSaveStatus(null);
    setStreak(getDailyStreak());
    setCoachState(null);
    setAiCoachState({ error: null, isLoading: false, message: null });
    loadPuzzle(dailyPuzzle);
    resetGame();
  }

  useEffect(() => {
    if (
      !isComplete ||
      !dateKey ||
      !dailyPuzzle ||
      completedResult ||
      hasSavedResult.current ||
      currentPuzzle.id !== dailyPuzzle.id
    ) {
      return;
    }

    hasSavedResult.current = true;
    const savedResult: DailyResult = {
      date: dateKey,
      puzzleId: dailyPuzzle.id,
      time: elapsedSeconds,
      mistakes,
      hintsUsed,
      brainScore: result.brainScore,
      accuracy: result.accuracy,
      difficulty: dailyPuzzle.difficulty,
      xpGained: result.xpGained,
      fasterThanPercent: result.fasterThanPercent,
      completedAt: new Date().toISOString(),
    };
    const nextStreak = saveDailyResult(savedResult);

    setCompletedResult(savedResult);
    setStreak(nextStreak);
    setShowResult(true);
    void saveDailyResultToSupabase(savedResult, nextStreak.currentStreak || 1).then(
      setLeaderboardStatus,
    );
    void saveGameSessionToSupabase({
      mode: "daily",
      puzzleId: dailyPuzzle.id,
      challengeDate: dateKey,
      difficulty: dailyPuzzle.difficulty,
      brainSharpness: result.brainScore,
      accuracy: result.accuracy,
      solveTimeSeconds: elapsedSeconds,
      mistakes,
      hintsUsed,
      xpGained: result.xpGained,
      completedAt: savedResult.completedAt,
      mistakeEvents,
    }).then(setSessionSaveStatus);
  }, [
    completedResult,
    dailyPuzzle,
    currentPuzzle.id,
    dateKey,
    elapsedSeconds,
    hintsUsed,
    isComplete,
    mistakeEvents,
    mistakes,
    result.accuracy,
    result.brainScore,
    result.fasterThanPercent,
    result.xpGained,
  ]);

  useEffect(() => {
    if (!completedResult || showResult || hasSyncedStoredResult.current) {
      return;
    }

    hasSyncedStoredResult.current = true;
    void saveDailyResultToSupabase(completedResult, streak.currentStreak || 1).then(
      setLeaderboardStatus,
    );
    void saveGameSessionToSupabase({
      mode: "daily",
      puzzleId: completedResult.puzzleId,
      challengeDate: completedResult.date,
      difficulty: completedResult.difficulty,
      brainSharpness: completedResult.brainScore,
      accuracy: completedResult.accuracy,
      solveTimeSeconds: completedResult.time,
      mistakes: completedResult.mistakes,
      hintsUsed: completedResult.hintsUsed,
      xpGained: completedResult.xpGained,
      completedAt: completedResult.completedAt,
      mistakeEvents: [],
    }).then(setSessionSaveStatus);
  }, [completedResult, showResult, streak.currentStreak]);

  if (!dateKey || !dailyPuzzle) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="energetic" />
        <div className="relative z-10 grid min-h-[50vh] place-items-center">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <CalendarCheck className="h-4 w-4 text-primary" />
            Preparing today&apos;s Brain Challenge...
          </div>
        </div>
      </PageShell>
    );
  }

  if (completedResult && !showResult) {
    return (
      <CompletedDailySummary
        displayDate={displayDate}
        hasServerDailyResult={hasServerDailyResult}
        isDebugMode={isDebugMode}
        personalization={personalization}
        leaderboardStatus={leaderboardStatus}
        onResetLocalDailyTestState={handleResetLocalDailyTestState}
        result={completedResult}
        sessionSaveStatus={sessionSaveStatus}
        streak={streak}
      />
    );
  }

  return (
    <PageShell className="relative isolate max-w-7xl overflow-hidden pb-24 pt-3 lg:pb-4 lg:pt-4">
      <MindokuAtmosphere environmentId={selectedEnvironment.id} mode="energetic" />
      <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
      {isDebugMode && (
        <DebugDailyResetCard
          hasServerDailyResult={hasServerDailyResult}
          onReset={handleResetLocalDailyTestState}
        />
      )}
      <GameCockpitLayout
        afterKeypad={
          <motion.div variants={cardReveal}>
            <PremiumEnvironmentSelector
              collapsible
              compact
              defaultCollapsed
              isPro={isPro}
              onUpgrade={() => setIsCoachUpgradeOpen(true)}
            />
          </motion.div>
        }
        assistantRail={
          <motion.div variants={cardReveal}>
            <GameAssistantPanel
              aiCoachError={aiCoachState.error}
              aiCoachMessage={aiCoachState.message}
              aiCoachUsageLabel={aiCoachUsageLabel}
              coachExplanation={coachExplanation}
              difficultyControl={<DailyDifficultyControl difficulty={dailyPuzzle.difficulty} />}
              hasSelectedCell={selectedIndex !== null}
              isPro={isPro}
              isAiCoachLoading={aiCoachState.isLoading}
              isComplete={isComplete}
              lensCandidates={selectedCandidates}
              lensMessage={
                selectedCellValue
                  ? `This cell is already filled with ${selectedCellValue}. Clear it to review candidates.`
                  : "Select an empty cell to inspect possible candidates."
              }
              onAskAiCoach={handleAskAiCoach}
              onExplain={handleExplainSelectedCell}
              onUseHint={useHint}
              sessionControls={<GameControls showNewPuzzle={false} />}
              statusLabel={getDifficultyLabel(dailyPuzzle.difficulty)}
              title="Daily ritual"
            />
          </motion.div>
        }
        boardPane={
          <motion.div variants={cardReveal}>
            <div className="relative mb-3 overflow-hidden rounded-lg border border-transparent p-0">
              <div className="pointer-events-none absolute -left-16 -top-24 h-48 w-72 rounded-full bg-warning/10 blur-3xl" />
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="relative flex flex-wrap gap-2"
                initial={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.26, ease: "easeOut" }}
              >
                <Badge>Today&apos;s Brain Challenge</Badge>
                <Badge className="border-primary/25 bg-primary/10 text-primary" variant="secondary">
                  {displayDate}
                </Badge>
                <StreakPill streak={streak.currentStreak} />
              </motion.div>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-normal sm:text-3xl">
                Measure your Brain Sharpness
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                One shared puzzle, one clear read on your focus, one quiet win for your future self.
              </p>
            </div>

            <div className="mb-2">
              <GameStatusBar
                items={[
                  { icon: Timer, label: "Timer", value: <GameTimer /> },
                  { icon: TriangleAlert, label: "Mistakes", value: mistakes.toString() },
                  { icon: Gauge, label: "Brain", value: result.brainScore.toString() },
                  { icon: Flame, label: "Progress", value: `${filledCells}/81` },
                ]}
              />
            </div>

            <SudokuBoard
              className="lg:max-w-[min(560px,calc(100vh-12.5rem))] xl:max-w-[min(580px,calc(100vh-12.5rem))]"
              coachExplanation={coachExplanation}
              environmentId={selectedEnvironment.id}
              tone="daily"
            />

            <div className="mt-3 lg:hidden">
              <NumberPad />
            </div>
          </motion.div>
        }
        desktopKeypad={<NumberPad orientation="keypad" />}
      />
      </motion.div>

      <GameResultModal
        difficulty={dailyPuzzle.difficulty}
        elapsedSeconds={elapsedSeconds}
        hintsUsed={hintsUsed}
        isOpen={showResult}
        focusPlan={personalization?.focusPlan}
        mistakeEvents={mistakeEvents}
        mistakes={mistakes}
        mode="daily"
        isPro={isPro}
        onExplainMistake={(cellIndex) => {
          const explanationBoard = board.map((value, index) =>
            index === cellIndex ? null : value,
          );
          selectCell(cellIndex);
          setCoachState({
            boardKey,
            explanation: explainSelectedCell(explanationBoard, solution, cellIndex),
            puzzleId: currentPuzzle.id,
          });
          return explainSelectedCell(explanationBoard, solution, cellIndex);
        }}
        onTrainTomorrow={() => setShowResult(false)}
        onTryAnother={() => router.push("/play")}
        result={result}
        sessionSaveMessage={sessionSaveStatus?.message ?? leaderboardStatus?.message ?? null}
        sessionSaveStatus={sessionSaveStatus?.status ?? leaderboardStatus?.status ?? null}
        streak={streak.currentStreak}
        trainingGoal={personalization?.trainingGoal}
      />
      <UpgradeModal
        isOpen={isCoachUpgradeOpen}
        onClose={() => setIsCoachUpgradeOpen(false)}
        source="coach"
      />
    </PageShell>
  );
}

function CompletedDailySummary({
  displayDate,
  hasServerDailyResult,
  isDebugMode,
  personalization,
  leaderboardStatus,
  onResetLocalDailyTestState,
  result,
  sessionSaveStatus,
  streak,
}: {
  displayDate: string;
  hasServerDailyResult: boolean;
  isDebugMode: boolean;
  personalization: ProfilePersonalization | null;
  leaderboardStatus: DailyResultSaveStatus | null;
  onResetLocalDailyTestState: () => void;
  result: DailyResult;
  sessionSaveStatus: GameSessionSaveStatus | null;
  streak: DailyStreak;
}) {
  const resultCopy = getBrainSharpnessResultCopy(result.brainScore);
  const focusInsight = getFocusInsight({
    accuracy: result.accuracy,
    brainScore: result.brainScore,
    difficulty: result.difficulty,
    elapsedSeconds: result.time,
    focusPlan: personalization?.focusPlan,
    hintsUsed: result.hintsUsed,
    mistakes: result.mistakes,
    mode: "daily",
    streak: streak.currentStreak,
    trainingGoal: personalization?.trainingGoal,
  });
  const saveCopy = getProgressionSaveCopy(sessionSaveStatus?.status ?? leaderboardStatus?.status);
  const reduceMotion = useReducedMotion();

  return (
    <PageShell className="relative isolate max-w-5xl overflow-hidden pt-8">
      <MindokuAtmosphere mode="energetic" />
      {isDebugMode && (
        <DebugDailyResetCard
          hasServerDailyResult={hasServerDailyResult}
          onReset={onResetLocalDailyTestState}
        />
      )}
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 overflow-hidden rounded-lg border border-warning/25 bg-card/85 shadow-[0_0_80px_rgb(245_158_11_/_0.12)]"
        initial={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.24, ease: "easeOut" }}
      >
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { opacity: [0.28, 0.62, 0.28], x: ["-16%", "16%", "-16%"] }
          }
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-warning/60 to-transparent"
          transition={{ duration: 5.5, ease: "easeInOut", repeat: Infinity }}
        />
        <div className="grid gap-7 border-b border-border/70 bg-secondary/30 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-9">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">You trained your focus today</Badge>
              <StreakPill streak={streak.currentStreak} />
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
              {getSessionTitle(result.brainScore)}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {displayDate} is logged. {resultCopy.message} Come back tomorrow to protect the
              ritual.
            </p>
          </div>
          <div className="grid min-h-52 place-items-center rounded-lg border border-warning/25 bg-warning/10 p-5 text-center shadow-[inset_0_0_36px_rgb(245_158_11_/_0.08)] sm:min-h-56">
            <div>
            <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-md border border-warning/30 bg-warning/15 text-warning">
              <Gauge className="h-5 w-5" />
            </div>
            <div className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Brain Sharpness
            </div>
            <div className="mt-2 font-display text-6xl font-semibold leading-none text-warning">
              {result.brainScore}
            </div>
            <div className="mt-2 text-xs text-muted-foreground">today&apos;s score</div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <PanelMetric label="Focused time" value={formatTime(result.time)} />
            <PanelMetric label="Accuracy" value={`${result.accuracy}%`} />
            <PanelMetric
              label="Clarity streak"
              value={streak.currentStreak > 0 ? `${streak.currentStreak} day` : "Start"}
            />
            <PanelMetric label="Faster than" value={`${result.fasterThanPercent}%`} />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <SummaryTile icon={Brain} label="XP gained" value={`+${result.xpGained} XP`} />
            <SummaryTile
              icon={Trophy}
              label="Daily comparison"
              value="Shared field"
            />
            <SummaryTile
              icon={CalendarCheck}
              label="Training load"
              value={getDifficultyLabel(result.difficulty)}
            />
          </div>

          <div className="rounded-lg border border-primary/25 bg-primary/10 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <Brain className="h-3.5 w-3.5" />
                  Focus insight
                </div>
                <p className="mt-3 text-sm leading-6">{focusInsight}</p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Come back tomorrow for the next shared clarity rep.
                </p>
              </div>
              <div className="rounded-md border border-primary/25 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
                {personalization?.focusPlan ?? "Daily clarity ritual"}
              </div>
            </div>
          </div>

          <div className="rounded-md border border-success/25 bg-success/10 px-4 py-3 text-sm leading-6 text-success">
            {saveCopy}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild>
              <Link href="/leaderboard">
                <Trophy className="h-4 w-4" />
                View Rankings
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/play">Try Focus Mode</Link>
            </Button>
          </div>

          {leaderboardStatus && (
            <div className="rounded-md border border-border/70 bg-background/45 px-4 py-3 text-sm leading-6 text-muted-foreground">
              {leaderboardStatus.message}
            </div>
          )}
        </div>
      </motion.section>
    </PageShell>
  );
}

function DailyDifficultyControl({ difficulty }: { difficulty: SudokuDifficulty }) {
  return (
    <div>
      <div className="mb-2 text-xs font-medium text-muted-foreground">Difficulty</div>
      <div className="rounded-lg border border-border/70 bg-background/45 p-3">
        <div className="font-display text-lg font-semibold">{getDifficultyLabel(difficulty)}</div>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Daily Challenge uses one shared puzzle for everyone.
        </p>
      </div>
    </div>
  );
}

function DebugDailyResetCard({
  hasServerDailyResult,
  onReset,
}: {
  hasServerDailyResult: boolean;
  onReset: () => void;
}) {
  return (
    <div className="relative z-10 mb-3 rounded-lg border border-warning/25 bg-warning/10 p-3 text-xs leading-5 text-muted-foreground">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-medium text-warning">Daily debug mode</div>
          <p>Reset local Daily completion and streak state for this browser only.</p>
          {hasServerDailyResult && (
            <p className="mt-1 text-warning">
              Supabase daily result still exists; local reset only affects this browser.
            </p>
          )}
        </div>
        <Button onClick={onReset} size="sm" type="button" variant="outline">
          Reset local Daily test state
        </Button>
      </div>
    </div>
  );
}

function PanelMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-secondary/70 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function SummaryTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <Icon className="mb-3 h-5 w-5 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function createBoardKey(board: Array<number | null>) {
  return board.map((value) => value ?? 0).join("");
}
