"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Gauge, Medal, Timer, TriangleAlert } from "lucide-react";

import { GameControls } from "@/components/game/GameControls";
import { GameAssistantPanel } from "@/components/game/GameAssistantPanel";
import { GameResultModal } from "@/components/game/GameResultModal";
import { GameTimer } from "@/components/game/GameTimer";
import { GameStatusBar } from "@/components/game/GameStatusBar";
import { NumberPad } from "@/components/game/NumberPad";
import { SudokuBoard } from "@/components/game/SudokuBoard";
import { Badge } from "@/components/ui/badge";
import { PageShell } from "@/components/ui/shell";
import { getCandidates } from "@/lib/sudoku/candidates";
import {
  difficultyOptions,
  getDifficultyLabel,
  type SudokuDifficulty,
} from "@/lib/sudoku/puzzles";
import { getDailyStreak } from "@/lib/daily/progress";
import { calculateBrainScore } from "@/lib/scoring/brainScore";
import { explainSelectedCell, type CoachExplanation } from "@/lib/sudoku/coach";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

export function PlayGame() {
  const {
    currentPuzzle,
    selectedDifficulty,
    board,
    solution,
    givenCells,
    selectedIndex,
    mistakes,
    hintsUsed,
    elapsedSeconds,
    isComplete,
    initializeGeneratedPuzzle,
    setDifficulty,
    startNewPuzzle,
    useHint,
  } = useGameStore();
  const [coachState, setCoachState] = useState<{
    boardKey: string;
    explanation: CoachExplanation;
    puzzleId: string;
  } | null>(null);

  useEffect(() => {
    initializeGeneratedPuzzle();
  }, [initializeGeneratedPuzzle]);

  useEffect(() => {
    if (currentPuzzle.id.startsWith("mindoku-daily-")) {
      startNewPuzzle();
    }
  }, [currentPuzzle.id, startNewPuzzle]);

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

  return (
    <PageShell className="max-w-7xl pb-24 pt-3 lg:pb-4 lg:pt-4">
      <section className="grid gap-4 lg:grid-cols-[minmax(0,560px)_minmax(360px,420px)] lg:items-start lg:justify-center xl:grid-cols-[minmax(0,580px)_minmax(390px,440px)]">
        <div className="min-w-0 lg:col-start-1">
          <div className="mx-auto w-full max-w-[600px] lg:mx-0">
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

            <SudokuBoard
              className="lg:max-w-[min(560px,calc(100vh-12.5rem))] xl:max-w-[min(580px,calc(100vh-12.5rem))]"
              coachExplanation={coachExplanation}
            />

            <div className="mt-3 lg:hidden">
              <NumberPad />
            </div>
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-16">
          <GameAssistantPanel
            coachExplanation={coachExplanation}
            difficultyControl={
              <DifficultySelector
                selectedDifficulty={selectedDifficulty}
                setDifficulty={setDifficulty}
              />
            }
            hasSelectedCell={selectedIndex !== null}
            isComplete={isComplete}
            lensCandidates={selectedCandidates}
            lensMessage={
              selectedCellValue
                ? `This cell is already filled with ${selectedCellValue}. Clear it to review candidates.`
                : "Select an empty cell to inspect possible candidates."
            }
            onExplain={() =>
              setCoachState({
                boardKey,
                explanation: explainSelectedCell(board, solution, selectedIndex),
                puzzleId: currentPuzzle.id,
              })
            }
            onUseHint={useHint}
            sessionControls={<GameControls />}
            statusLabel={isComplete ? "Complete" : "Active"}
            title={currentPuzzle.title}
          />

          <div className="hidden rounded-lg border border-border/70 bg-card/80 p-3 shadow-sm backdrop-blur lg:block">
            <NumberPad orientation="keypad" />
          </div>

          {isComplete && (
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
          )}
        </aside>
      </section>
      <GameResultModal
        difficulty={currentPuzzle.difficulty}
        elapsedSeconds={elapsedSeconds}
        hintsUsed={hintsUsed}
        isOpen={isComplete}
        mistakes={mistakes}
        onTryAnother={startNewPuzzle}
        result={result}
        streak={streak}
        subtitle="A clean Focus Mode session logged for speed, precision, and reasoning discipline."
      />
    </PageShell>
  );
}

function DifficultySelector({
  selectedDifficulty,
  setDifficulty,
}: {
  selectedDifficulty: SudokuDifficulty;
  setDifficulty: (difficulty: SudokuDifficulty) => void;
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
              onClick={() => setDifficulty(difficulty)}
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

function createBoardKey(board: Array<number | null>) {
  return board.map((value) => value ?? 0).join("");
}
