"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  CalendarCheck,
  Flame,
  Gauge,
  Lightbulb,
  Timer,
  Trophy,
  TriangleAlert,
} from "lucide-react";

import { GameControls } from "@/components/game/GameControls";
import { GameResultModal } from "@/components/game/GameResultModal";
import { GameTimer, formatTime } from "@/components/game/GameTimer";
import { AiCoachPanel } from "@/components/ai/AiCoachPanel";
import { NumberPad } from "@/components/game/NumberPad";
import { SudokuBoard } from "@/components/game/SudokuBoard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageShell } from "@/components/ui/shell";
import { getDisplayDate, getLocalDateKey, getTodayDailyPuzzle } from "@/lib/daily/challenge";
import {
  getDailyResult,
  getDailyStreak,
  saveDailyResult,
  type DailyResult,
  type DailyStreak,
} from "@/lib/daily/progress";
import {
  saveDailyResultToSupabase,
  type DailyResultSaveStatus,
} from "@/lib/leaderboard/dailyResults";
import { calculateBrainScore } from "@/lib/scoring/brainScore";
import { getBrainSharpnessResultCopy } from "@/lib/scoring/resultCopy";
import { getCandidates } from "@/lib/sudoku/candidates";
import { explainSelectedCell, type CoachExplanation } from "@/lib/sudoku/coach";
import { getDifficultyLabel } from "@/lib/sudoku/puzzles";
import { useGameStore } from "@/store/gameStore";

export function DailyChallenge() {
  const router = useRouter();
  const hasSavedResult = useRef(false);
  const hasSyncedStoredResult = useRef(false);
  const dateKey = useMemo(() => getLocalDateKey(), []);
  const displayDate = useMemo(() => getDisplayDate(dateKey), [dateKey]);
  const dailyPuzzle = useMemo(() => getTodayDailyPuzzle(dateKey), [dateKey]);
  const [completedResult, setCompletedResult] = useState<DailyResult | null>(null);
  const [streak, setStreak] = useState<DailyStreak>({
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
  });
  const [showResult, setShowResult] = useState(false);
  const [leaderboardStatus, setLeaderboardStatus] = useState<DailyResultSaveStatus | null>(null);

  const {
    currentPuzzle,
    board,
    solution,
    givenCells,
    selectedIndex,
    mistakes,
    hintsUsed,
    elapsedSeconds,
    isComplete,
    loadPuzzle,
    useHint,
  } = useGameStore();
  const [coachState, setCoachState] = useState<{
    boardKey: string;
    explanation: CoachExplanation;
    puzzleId: string;
  } | null>(null);

  useEffect(() => {
    window.queueMicrotask(() => {
      const todayResult = getDailyResult(dateKey);
      setCompletedResult(todayResult);
      setStreak(getDailyStreak());

      if (!todayResult) {
        loadPuzzle(dailyPuzzle);
      }
    });
  }, [dailyPuzzle, dateKey, loadPuzzle]);

  const filledCells = board.filter(Boolean).length;
  const givenCount = givenCells.filter(Boolean).length;
  const correctPlacements = Math.max(1, filledCells - givenCount);
  const result = calculateBrainScore({
    difficulty: dailyPuzzle.difficulty,
    elapsedSeconds,
    mistakes,
    hintsUsed,
    correctPlacements,
  });
  const selectedCellValue = selectedIndex === null ? null : board[selectedIndex];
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

  useEffect(() => {
    if (
      !isComplete ||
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
  }, [
    completedResult,
    currentPuzzle.id,
    dailyPuzzle.difficulty,
    dailyPuzzle.id,
    dateKey,
    elapsedSeconds,
    hintsUsed,
    isComplete,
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
  }, [completedResult, showResult, streak.currentStreak]);

  if (completedResult && !showResult) {
    return (
      <CompletedDailySummary
        displayDate={displayDate}
        leaderboardStatus={leaderboardStatus}
        result={completedResult}
        streak={streak}
      />
    );
  }

  return (
    <PageShell className="max-w-7xl pt-6">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="min-w-0">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge>Today&apos;s Brain Challenge</Badge>
                <Badge variant="secondary">{displayDate}</Badge>
              </div>
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
                Measure your Brain Sharpness
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Your daily mental gym is ready. One shared puzzle, one clear read on your focus,
                one quiet win for your future self.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:min-w-80">
              <MiniStat icon={Timer} label="Time" value={<GameTimer />} />
              <MiniStat icon={TriangleAlert} label="Mistakes" value={mistakes.toString()} />
              <MiniStat icon={Flame} label="Streak" value={streak.currentStreak.toString()} />
            </div>
          </div>

          <div className="flex justify-center lg:justify-start">
            <SudokuBoard coachExplanation={coachExplanation} />
          </div>

          <div className="mt-4 lg:hidden">
            <NumberPad />
          </div>
        </div>

        <aside className="grid gap-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle>Daily ritual</CardTitle>
                  <CardDescription>One shared puzzle today. Measure clarity under calm pressure.</CardDescription>
                </div>
                <Badge variant={isComplete ? "success" : "default"}>
                  {getDifficultyLabel(dailyPuzzle.difficulty)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <PanelMetric label="Brain preview" value={result.brainScore.toString()} />
                <PanelMetric label="Progress" value={`${filledCells}/81`} />
                <PanelMetric label="Hints used" value={hintsUsed.toString()} />
                <PanelMetric label="Accuracy" value={`${result.accuracy}%`} />
              </div>
              <Separator />
              <GameControls showNewPuzzle={false} />
            </CardContent>
          </Card>

          <AiCoachPanel
            explanation={coachExplanation}
            hasSelectedCell={selectedIndex !== null}
            isComplete={isComplete}
            onExplain={() =>
              setCoachState({
                boardKey,
                explanation: explainSelectedCell(board, solution, selectedIndex),
                puzzleId: currentPuzzle.id,
              })
            }
            onUseHint={useHint}
          />

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>Candidate Lens</CardTitle>
                  <CardDescription>Reason through the selected cell before committing.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {selectedCandidates.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedCandidates.map((candidate) => (
                    <span
                      className="grid h-9 w-9 place-items-center rounded-md border border-primary/30 bg-primary/10 text-sm font-semibold text-primary"
                      key={candidate}
                    >
                      {candidate}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  {selectedCellValue
                    ? `This cell is already filled with ${selectedCellValue}. Clear it to review candidates.`
                    : "Select an empty cell to inspect possible candidates."}
                </p>
              )}
            </CardContent>
          </Card>

          <div className="hidden lg:block">
            <NumberPad />
          </div>
        </aside>
      </section>

      <GameResultModal
        difficulty={dailyPuzzle.difficulty}
        elapsedSeconds={elapsedSeconds}
        hintsUsed={hintsUsed}
        isOpen={showResult}
        mistakes={mistakes}
        onTrainTomorrow={() => setShowResult(false)}
        onTryAnother={() => router.push("/play")}
        result={result}
        streak={streak.currentStreak}
      />
    </PageShell>
  );
}

function CompletedDailySummary({
  displayDate,
  leaderboardStatus,
  result,
  streak,
}: {
  displayDate: string;
  leaderboardStatus: DailyResultSaveStatus | null;
  result: DailyResult;
  streak: DailyStreak;
}) {
  const resultCopy = getBrainSharpnessResultCopy(result.brainScore);

  return (
    <PageShell className="max-w-5xl pt-8">
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-lg border border-success/25 bg-card/85 shadow-[0_0_80px_rgb(34_197_94_/_0.12)]"
        initial={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.24, ease: "easeOut" }}
      >
        <div className="grid gap-6 border-b border-border/70 bg-secondary/30 p-6 sm:grid-cols-[1fr_220px] sm:p-8">
          <div>
            <Badge variant="success">You trained your focus today</Badge>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
              {resultCopy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {displayDate} is logged. {resultCopy.message} Come back tomorrow to keep your clarity
              streak.
            </p>
          </div>
          <div className="rounded-lg border border-primary/25 bg-primary/10 p-5 text-center">
            <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-md border border-primary/30 bg-primary/15 text-primary">
              <Gauge className="h-5 w-5" />
            </div>
            <div className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Brain Sharpness
            </div>
            <div className="mt-2 font-display text-6xl font-semibold leading-none text-primary">
              {result.brainScore}
            </div>
            <div className="mt-2 text-xs text-muted-foreground">today&apos;s score</div>
          </div>
        </div>

        <div className="grid gap-5 p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <PanelMetric label="Focused time" value={formatTime(result.time)} />
            <PanelMetric label="Accuracy" value={`${result.accuracy}%`} />
            <PanelMetric label="Clarity streak" value={`${streak.currentStreak}`} />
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

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild>
              <Link href="/leaderboard">
                <Trophy className="h-4 w-4" />
                View Rankings
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/play">Train Again</Link>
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

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Timer;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-card/80 p-3">
      <Icon className="mb-2 h-4 w-4 text-primary" />
      <div className="font-display text-lg font-semibold leading-none">{value}</div>
      <div className="mt-1 text-[11px] font-medium text-muted-foreground">{label}</div>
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
