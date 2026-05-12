"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Gauge, Lightbulb, Medal, Timer, TriangleAlert } from "lucide-react";

import { GameControls } from "@/components/game/GameControls";
import { GameTimer, formatTime } from "@/components/game/GameTimer";
import { NumberPad } from "@/components/game/NumberPad";
import { SudokuBoard } from "@/components/game/SudokuBoard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageShell } from "@/components/ui/shell";
import { getCandidates } from "@/lib/sudoku/candidates";
import { starterPuzzle } from "@/lib/sudoku/puzzles";
import { useGameStore } from "@/store/gameStore";

function getBrainScorePreview(mistakes: number, hintsUsed: number, elapsedSeconds: number) {
  const score = 100 - mistakes * 8 - hintsUsed * 6 - Math.floor(elapsedSeconds / 90);

  return Math.max(35, Math.min(100, score));
}

export function PlayGame() {
  const { board, selectedIndex, mistakes, hintsUsed, elapsedSeconds, isComplete } = useGameStore();
  const selectedCandidates = useMemo(() => {
    if (selectedIndex === null) {
      return [];
    }

    return getCandidates(board, selectedIndex);
  }, [board, selectedIndex]);
  const filledCells = board.filter(Boolean).length;
  const brainScore = getBrainScorePreview(mistakes, hintsUsed, elapsedSeconds);

  return (
    <PageShell className="max-w-7xl pt-6">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="min-w-0">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant={isComplete ? "success" : "default"}>{starterPuzzle.difficulty} training</Badge>
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
                Focus Mode
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                A calm Sudoku workout for concentration, pattern recognition, and sharper decisions.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:min-w-80">
              <MiniStat icon={Timer} label="Time" value={<GameTimer />} />
              <MiniStat icon={TriangleAlert} label="Mistakes" value={mistakes.toString()} />
              <MiniStat icon={Gauge} label="Brain" value={brainScore.toString()} />
            </div>
          </div>

          <div className="flex justify-center lg:justify-start">
            <SudokuBoard />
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
                  <CardTitle>{starterPuzzle.title}</CardTitle>
                  <CardDescription>Train your brain daily through focused placement.</CardDescription>
                </div>
                <Badge variant={isComplete ? "success" : "secondary"}>{isComplete ? "Complete" : "Active"}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <PanelMetric label="Progress" value={`${filledCells}/81`} />
                <PanelMetric label="Hints used" value={hintsUsed.toString()} />
                <PanelMetric label="Elapsed" value={formatTime(elapsedSeconds)} />
                <PanelMetric label="Mistakes" value={mistakes.toString()} />
              </div>
              <Separator />
              <GameControls />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>Candidate Lens</CardTitle>
                  <CardDescription>Selected-cell possibilities from current constraints.</CardDescription>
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
                  Select an empty cell to inspect possible candidates.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="hidden lg:block">
            <NumberPad />
          </div>

          {isComplete && (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-success/35 bg-success/10 p-5"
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
                    Brain Sharpness preview: {brainScore}. The full result screen comes next.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </aside>
      </section>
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
