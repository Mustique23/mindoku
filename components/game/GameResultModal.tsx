"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarClock, Medal, RotateCw, Trophy, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatTime } from "@/components/game/GameTimer";
import type { BrainScoreBreakdown } from "@/lib/scoring/brainScore";
import { getDifficultyLabel, type SudokuDifficulty } from "@/lib/sudoku/puzzles";

type GameResultModalProps = {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  difficulty: SudokuDifficulty;
  streak: number;
  result: BrainScoreBreakdown;
  onTryAnother: () => void;
  onTrainTomorrow?: () => void;
};

export function GameResultModal({
  isOpen,
  title = "You trained your focus today",
  subtitle = "A complete session logged for your Brain Sharpness.",
  elapsedSeconds,
  mistakes,
  hintsUsed,
  difficulty,
  streak,
  result,
  onTryAnother,
  onTrainTomorrow,
}: GameResultModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 grid place-items-center bg-background/82 px-4 py-6 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Puzzle completion result"
    >
      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-3xl overflow-hidden rounded-lg border border-primary/25 bg-card shadow-glow"
        initial={{ opacity: 0, scale: 0.98, y: 16 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      >
        <div className="border-b border-border/70 bg-secondary/35 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success">
                <Medal className="h-3.5 w-3.5" />
                Workout complete
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-4xl">
                {title}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{subtitle}</p>
            </div>
            <div className="rounded-lg border border-primary/25 bg-primary/10 p-4 text-center">
              <div className="text-xs font-medium text-muted-foreground">Brain Sharpness</div>
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="mt-1 font-display text-5xl font-semibold text-primary"
                initial={{ opacity: 0, y: 8 }}
                transition={{ delay: 0.12, duration: 0.25 }}
              >
                {result.brainScore}
              </motion.div>
              <div className="mt-1 text-xs text-muted-foreground">out of 100</div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ResultMetric label="Solve time" value={formatTime(elapsedSeconds)} />
            <ResultMetric label="Accuracy" value={`${result.accuracy}%`} />
            <ResultMetric label="Mistakes" value={mistakes.toString()} />
            <ResultMetric label="Hints used" value={hintsUsed.toString()} />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <HighlightMetric
              icon={Zap}
              label="XP gained"
              value={`+${result.xpGained} XP`}
              tone="primary"
            />
            <HighlightMetric
              icon={CalendarClock}
              label="Streak update"
              value={`${streak} day${streak === 1 ? "" : "s"}`}
              tone="success"
            />
            <HighlightMetric
              icon={Trophy}
              label="Today's pace"
              value={`Faster than ${result.fasterThanPercent}%`}
              tone="warning"
            />
          </div>

          <div className="rounded-lg border border-border/70 bg-background/45 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Difficulty
                </div>
                <div className="mt-1 font-display text-xl font-semibold">
                  {getDifficultyLabel(difficulty)}
                </div>
              </div>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                You solved faster than {result.fasterThanPercent}% of players today.
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <Button asChild type="button" variant="outline">
              <Link href="/leaderboard">
                <Trophy className="h-4 w-4" />
                View Rankings
              </Link>
            </Button>
            <Button onClick={onTryAnother} type="button">
              <RotateCw className="h-4 w-4" />
              Try another puzzle
            </Button>
            <Button asChild={Boolean(!onTrainTomorrow)} onClick={onTrainTomorrow} type="button" variant="secondary">
              {onTrainTomorrow ? (
                <>
                  Train again tomorrow
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <Link href="/daily">
                  Train again tomorrow
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ResultMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-secondary/55 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}

function HighlightMetric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
  tone: "primary" | "success" | "warning";
}) {
  const toneClass = {
    primary: "border-primary/25 bg-primary/10 text-primary",
    success: "border-success/25 bg-success/10 text-success",
    warning: "border-warning/25 bg-warning/10 text-warning",
  }[tone];

  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <div className={`mb-3 grid h-9 w-9 place-items-center rounded-md border ${toneClass}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}
