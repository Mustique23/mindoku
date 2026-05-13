"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Gauge, History, Medal, Timer, TriangleAlert } from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { GameControls } from "@/components/game/GameControls";
import { GameAssistantPanel } from "@/components/game/GameAssistantPanel";
import { GameCockpitLayout } from "@/components/game/GameCockpitLayout";
import { GameResultModal } from "@/components/game/GameResultModal";
import { formatTime, GameTimer } from "@/components/game/GameTimer";
import { GameStatusBar } from "@/components/game/GameStatusBar";
import { NumberPad } from "@/components/game/NumberPad";
import { PremiumEnvironmentSelector } from "@/components/premium/PremiumEnvironmentSelector";
import { SudokuBoard } from "@/components/game/SudokuBoard";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/ui/shell";
import { createCellCoachContext } from "@/lib/ai/coachContext";
import {
  getAiCoachUsageStatus,
  requestAiCoachWithUsage,
  type AiCoachUsageStatus,
} from "@/lib/ai/coachUsage";
import {
  clearSavedPlayProgress,
  getSavedPlayProgress,
  savePlayProgress,
  type SavedPlayProgress,
} from "@/lib/game/playProgress";
import { getCandidates } from "@/lib/sudoku/candidates";
import {
  difficultyOptions,
  getDifficultyLabel,
  type SudokuDifficulty,
} from "@/lib/sudoku/puzzles";
import { getDailyStreak } from "@/lib/daily/progress";
import { cardReveal, pageReveal } from "@/lib/motion/presets";
import { usePremiumEnvironment } from "@/lib/premium/usePremiumEnvironment";
import { calculateBrainScore } from "@/lib/scoring/brainScore";
import {
  saveGameSessionToSupabase,
  type GameSessionSaveStatus,
} from "@/lib/supabase/gameSessions";
import {
  getCurrentProfilePersonalization,
  type ProfilePersonalization,
} from "@/lib/supabase/personalization";
import { explainSelectedCell, type CoachExplanation } from "@/lib/sudoku/coach";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function PlayGame() {
  const {
    currentPuzzle,
    selectedDifficulty,
    hasGeneratedInitialPuzzle,
    board,
    solution,
    givenCells,
    notes,
    notesMode,
    selectedIndex,
    mistakes,
    mistakeEvents,
    hintsUsed,
    elapsedSeconds,
    isComplete,
    initializeGeneratedPuzzle,
    restoreGameProgress,
    resetGame,
    setMode,
    startNewPuzzle,
    selectCell,
    useHint,
  } = useGameStore();
  const hasSavedSession = useRef(false);
  const [coachState, setCoachState] = useState<{
    boardKey: string;
    explanation: CoachExplanation;
    puzzleId: string;
  } | null>(null);
  const [hasResolvedInitialProgress, setHasResolvedInitialProgress] = useState(false);
  const [savedProgressToResume, setSavedProgressToResume] = useState<SavedPlayProgress | null>(null);
  const [restoredMessage, setRestoredMessage] = useState<string | null>(null);
  const [sessionSaveStatus, setSessionSaveStatus] = useState<GameSessionSaveStatus | null>(null);
  const [pendingDifficulty, setPendingDifficulty] = useState<SudokuDifficulty | null>(null);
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

  useEffect(() => {
    setMode("play");

    const savedProgress = getSavedPlayProgress();
    if (savedProgress) {
      window.queueMicrotask(() => {
        setSavedProgressToResume(savedProgress);
        setHasResolvedInitialProgress(true);
      });
      return;
    }

    initializeGeneratedPuzzle();
    window.queueMicrotask(() => setHasResolvedInitialProgress(true));
  }, [initializeGeneratedPuzzle, setMode]);

  useEffect(() => {
    void getCurrentProfilePersonalization().then(setPersonalization);
  }, []);

  useEffect(() => {
    if (currentPuzzle.id.startsWith("mindoku-daily-")) {
      handleNewPuzzle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPuzzle.id]);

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
  const filledCells = board.filter(Boolean).length;
  const correctPlacements = Math.max(1, filledCells - givenCells.filter(Boolean).length);
  const result = calculateBrainScore({
    difficulty: currentPuzzle.difficulty,
    elapsedSeconds,
    mistakes,
    hintsUsed,
    correctPlacements,
  });
  const streak = isComplete && typeof window !== "undefined" ? getDailyStreak().currentStreak : 0;
  const isPro = personalization?.isPro ?? false;
  const { selectedEnvironment } = usePremiumEnvironment(isPro);
  const aiCoachUsageLabel = personalization?.isPro
    ? getAiCoachUsageStatus(true).label
    : aiCoachUsage.label;

  useEffect(() => {
    if (
      !hasGeneratedInitialPuzzle ||
      currentPuzzle.id.startsWith("mindoku-daily-") ||
      !currentPuzzle.id ||
      savedProgressToResume
    ) {
      return;
    }

    if (isComplete || !hasMeaningfulPlayProgress(board, notes, givenCells, mistakes, hintsUsed)) {
      clearSavedPlayProgress();
      return;
    }

    savePlayProgress({
      puzzle: currentPuzzle,
      difficulty: currentPuzzle.difficulty,
      board,
      notes,
      elapsedSeconds,
      mistakes,
      hintsUsed,
      notesMode,
      selectedIndex,
      mistakeEvents,
    });
  }, [
    board,
    currentPuzzle,
    elapsedSeconds,
    hasGeneratedInitialPuzzle,
    hintsUsed,
    isComplete,
    mistakeEvents,
    mistakes,
    notes,
    notesMode,
    givenCells,
    savedProgressToResume,
    selectedIndex,
  ]);

  useEffect(() => {
    if (!isComplete || hasSavedSession.current || currentPuzzle.id.startsWith("mindoku-daily-")) {
      return;
    }

    hasSavedSession.current = true;
    const completedAt = new Date().toISOString();
    void saveGameSessionToSupabase({
      mode: "play",
      puzzleId: currentPuzzle.id,
      challengeDate: null,
      difficulty: currentPuzzle.difficulty,
      brainSharpness: result.brainScore,
      accuracy: result.accuracy,
      solveTimeSeconds: elapsedSeconds,
      mistakes,
      hintsUsed,
      xpGained: result.xpGained,
      completedAt,
      mistakeEvents,
    }).then(setSessionSaveStatus);
  }, [
    currentPuzzle.difficulty,
    currentPuzzle.id,
    elapsedSeconds,
    hintsUsed,
    isComplete,
    mistakeEvents,
    mistakes,
    result.accuracy,
    result.brainScore,
    result.xpGained,
  ]);

  function clearPlaySessionUiState() {
    clearSavedPlayProgress();
    hasSavedSession.current = false;
    setSavedProgressToResume(null);
    setRestoredMessage(null);
    setSessionSaveStatus(null);
    setCoachState(null);
    setAiCoachState({ error: null, isLoading: false, message: null });
  }

  function handleNewPuzzle(difficulty = selectedDifficulty) {
    clearPlaySessionUiState();
    startNewPuzzle(difficulty);
  }

  function handleDifficultySelect(difficulty: SudokuDifficulty) {
    if (difficulty === selectedDifficulty && currentPuzzle.difficulty === difficulty) {
      return;
    }

    const hasProgress =
      !isComplete && hasMeaningfulPlayProgress(board, notes, givenCells, mistakes, hintsUsed);

    if (hasProgress) {
      setPendingDifficulty(difficulty);
      return;
    }

    handleNewPuzzle(difficulty);
  }

  function confirmDifficultySwitch() {
    if (!pendingDifficulty) {
      return;
    }

    handleNewPuzzle(pendingDifficulty);
    setPendingDifficulty(null);
  }

  function cancelDifficultySwitch() {
    setPendingDifficulty(null);
  }

  function handleResumeSavedProgress() {
    if (!savedProgressToResume) {
      return;
    }

    restoreGameProgress(savedProgressToResume);
    setSavedProgressToResume(null);
    setRestoredMessage("Session restored. Keep the line of thought warm.");
  }

  function handleResetGame() {
    clearSavedPlayProgress();
    setRestoredMessage(null);
    setAiCoachState({ error: null, isLoading: false, message: null });
    resetGame();
  }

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
    if (selectedIndex === null || isComplete) {
      return;
    }

    const explanation = handleExplainSelectedCell();
    const isPro = personalization?.isPro ?? false;
    const context = createCellCoachContext({
      board,
      brainSharpness: result.brainScore,
      deterministic: explanation,
      difficulty: currentPuzzle.difficulty,
      focusPlan: personalization?.focusPlan,
      hintsUsed,
      mistakes,
      mode: "play",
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

  if (!hasResolvedInitialProgress && !hasGeneratedInitialPuzzle) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="calm" />
        <div className="relative z-10 grid min-h-[50vh] place-items-center">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <History className="h-4 w-4 text-primary" />
            Checking your saved Focus session...
          </div>
        </div>
      </PageShell>
    );
  }

  if (savedProgressToResume) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="calm" />
        <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
          <ResumeSavedSessionCard
            progress={savedProgressToResume}
            onResume={handleResumeSavedProgress}
            onStartNew={handleNewPuzzle}
          />
        </motion.div>
      </PageShell>
    );
  }

  return (
    <PageShell className="relative isolate max-w-7xl overflow-hidden pb-24 pt-3 lg:pb-4 lg:pt-4">
      <MindokuAtmosphere environmentId={selectedEnvironment.id} mode="calm" />
      <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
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
                difficultyControl={
                  <DifficultySelector
                    selectedDifficulty={selectedDifficulty}
                    onSelectDifficulty={handleDifficultySelect}
                  />
                }
                hasSelectedCell={selectedIndex !== null}
                isPro={isPro}
                isComplete={isComplete}
                lensCandidates={selectedCandidates}
                lensMessage={
                  selectedCellValue
                    ? `This cell is already filled with ${selectedCellValue}. Clear it to review candidates.`
                    : "Select an empty cell to inspect possible candidates."
                }
                isAiCoachLoading={aiCoachState.isLoading}
                onAskAiCoach={handleAskAiCoach}
                onExplain={handleExplainSelectedCell}
                onUseHint={useHint}
                sessionControls={<GameControls onNewPuzzle={handleNewPuzzle} onResetGame={handleResetGame} />}
                statusLabel={isComplete ? "Complete" : "Active"}
                title={currentPuzzle.title}
              />
            </motion.div>
          }
          boardPane={
            <motion.div variants={cardReveal}>
              <div className="mb-3">
                <Badge variant={isComplete ? "success" : "default"}>
                  {getDifficultyLabel(currentPuzzle.difficulty)} training
                </Badge>
                <h1 className="mt-2 font-display text-2xl font-semibold tracking-normal sm:text-3xl">
                  Focus Mode
                </h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                  A calm Sudoku workout for concentration, pattern recognition, and sharper decisions.
                </p>
              </div>

              <div className="mb-2">
                <GameStatusBar
                  items={[
                    { icon: Timer, label: "Timer", value: <GameTimer /> },
                    { icon: TriangleAlert, label: "Mistakes", value: mistakes.toString() },
                    { icon: Gauge, label: "Brain", value: result.brainScore.toString() },
                    { icon: Medal, label: "Progress", value: `${filledCells}/81` },
                  ]}
                />
              </div>

              {restoredMessage && !isComplete && (
                <div className="mb-3 flex flex-col gap-3 rounded-lg border border-primary/25 bg-primary/10 p-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-primary" />
                    <span>{restoredMessage}</span>
                  </div>
                  <Button
                    onClick={() => setRestoredMessage(null)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Dismiss
                  </Button>
                </div>
              )}

              <SudokuBoard
                className="lg:max-w-[min(560px,calc(100vh-12.5rem))] xl:max-w-[min(580px,calc(100vh-12.5rem))]"
                coachExplanation={coachExplanation}
                environmentId={selectedEnvironment.id}
                tone="focus"
              />

              <div className="mt-3 lg:hidden">
                <NumberPad />
              </div>
            </motion.div>
          }
          completionPanel={
            isComplete ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-lg border border-success/35 bg-success/10 p-5"
                initial={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-md bg-success text-success-foreground">
                    <Medal className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold">Workout complete</div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      Brain Sharpness: {result.brainScore}. Your session is ready for review.
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : null
          }
          desktopKeypad={<NumberPad orientation="keypad" />}
        />
      </motion.div>
      <GameResultModal
        difficulty={currentPuzzle.difficulty}
        elapsedSeconds={elapsedSeconds}
        hintsUsed={hintsUsed}
        isOpen={isComplete}
        focusPlan={personalization?.focusPlan}
        mistakeEvents={mistakeEvents}
        mistakes={mistakes}
        mode="play"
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
        onTryAnother={handleNewPuzzle}
        result={result}
        sessionSaveMessage={sessionSaveStatus?.message ?? null}
        sessionSaveStatus={sessionSaveStatus?.status ?? null}
        streak={streak}
        subtitle="A clean Focus Mode session logged for speed, precision, and reasoning discipline."
        trainingGoal={personalization?.trainingGoal}
      />
      <UpgradeModal
        isOpen={isCoachUpgradeOpen}
        onClose={() => setIsCoachUpgradeOpen(false)}
        source="coach"
      />
      <DifficultySwitchDialog
        difficulty={pendingDifficulty}
        onCancel={cancelDifficultySwitch}
        onConfirm={confirmDifficultySwitch}
      />
    </PageShell>
  );
}

function DifficultySelector({
  onSelectDifficulty,
  selectedDifficulty,
}: {
  onSelectDifficulty: (difficulty: SudokuDifficulty) => void;
  selectedDifficulty: SudokuDifficulty;
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-medium text-muted-foreground">Difficulty</div>
      <div className="grid grid-cols-4 gap-1 rounded-lg border border-border/70 bg-background/45 p-1">
        {difficultyOptions.map((difficulty) => {
          const isSelected = selectedDifficulty === difficulty;

          return (
            <button
              className={cn(
                "h-9 rounded-md text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                isSelected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              )}
              key={difficulty}
              onClick={() => onSelectDifficulty(difficulty)}
              type="button"
            >
              {getDifficultyLabel(difficulty)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DifficultySwitchDialog({
  difficulty,
  onCancel,
  onConfirm,
}: {
  difficulty: SudokuDifficulty | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!difficulty) {
    return null;
  }

  return (
    <div
      aria-label="Confirm new puzzle"
      aria-modal="true"
      className="fixed inset-0 z-[950] grid place-items-center bg-background/80 px-4 backdrop-blur-xl"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-lg border border-warning/30 bg-card p-5 shadow-[0_0_70px_rgb(245_158_11_/_0.12)]">
        <Badge className="border-warning/30 bg-warning/10 text-warning" variant="secondary">
          New puzzle
        </Badge>
        <h2 className="mt-4 font-display text-2xl font-semibold tracking-normal">
          Start a new {getDifficultyLabel(difficulty)} puzzle?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Current progress will be lost.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button onClick={onCancel} type="button" variant="outline">
            Keep current puzzle
          </Button>
          <Button onClick={onConfirm} type="button">
            Start new puzzle
          </Button>
        </div>
      </div>
    </div>
  );
}

function ResumeSavedSessionCard({
  progress,
  onResume,
  onStartNew,
}: {
  progress: SavedPlayProgress;
  onResume: () => void;
  onStartNew: () => void;
}) {
  const filledCells = progress.board.filter(Boolean).length;

  return (
    <section className="overflow-hidden rounded-lg border border-primary/25 bg-card shadow-[0_0_80px_rgb(129_140_248_/_0.12)]">
      <div className="grid gap-6 border-b border-border/70 bg-secondary/30 p-6 sm:grid-cols-[1fr_220px] sm:p-8">
        <div>
          <Badge>Resume saved Focus session</Badge>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            Continue your focus session.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Mindoku found a saved Focus Mode puzzle. Resume the same line of reasoning, or start
            fresh with a new training board.
          </p>
        </div>
        <div className="rounded-lg border border-primary/25 bg-primary/10 p-5">
          <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Progress
          </div>
          <div className="mt-2 font-display text-4xl font-semibold text-primary">
            {filledCells}/81
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            saved {new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(progress.savedAt))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-6 sm:p-8">
        <div className="grid gap-3 sm:grid-cols-4">
          <ResumeMetric label="Difficulty" value={getDifficultyLabel(progress.difficulty)} />
          <ResumeMetric label="Elapsed" value={formatTime(progress.elapsedSeconds)} />
          <ResumeMetric label="Mistakes" value={progress.mistakes.toString()} />
          <ResumeMetric label="Hints" value={progress.hintsUsed.toString()} />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={onResume} size="lg" type="button">
            Resume
          </Button>
          <Button onClick={onStartNew} size="lg" type="button" variant="outline">
            Start new puzzle
          </Button>
        </div>
      </div>
    </section>
  );
}

function ResumeMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function createBoardKey(board: Array<number | null>) {
  return board.map((value) => value ?? 0).join("");
}

function hasMeaningfulPlayProgress(
  board: Array<number | null>,
  notes: number[][],
  givenCells: boolean[],
  mistakes: number,
  hintsUsed: number,
) {
  return (
    board.some((value, index) => !givenCells[index] && value !== null) ||
    notes.some((cellNotes) => cellNotes.length > 0) ||
    mistakes > 0 ||
    hintsUsed > 0
  );
}
