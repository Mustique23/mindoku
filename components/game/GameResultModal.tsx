"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  ArrowRight,
  Brain,
  CalendarClock,
  Clock3,
  Flame,
  Gauge,
  ListChecks,
  Loader2,
  Lock,
  Medal,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

import { formatTime } from "@/components/game/GameTimer";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { Button } from "@/components/ui/button";
import { StreakPill } from "@/components/ui/streak-pill";
import { createMistakeCoachContext } from "@/lib/ai/coachContext";
import {
  getAiCoachUsageStatus,
  requestAiCoachWithUsage,
  type AiCoachUsageStatus,
} from "@/lib/ai/coachUsage";
import type { BrainScoreBreakdown } from "@/lib/scoring/brainScore";
import { getBrainSharpnessResultCopy } from "@/lib/scoring/resultCopy";
import {
  getFocusInsight,
  getProgressionSaveCopy,
  getSessionPerformanceInsight,
  getSessionTitle,
} from "@/lib/scoring/sessionInsights";
import type { CoachExplanation } from "@/lib/sudoku/coach";
import { getDifficultyLabel, type SudokuDifficulty } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";
import type { GameMode, MistakeEvent } from "@/store/gameStore";

type GameResultModalProps = {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  difficulty: SudokuDifficulty;
  focusPlan?: string | null;
  isPro?: boolean;
  trainingGoal?: string | null;
  mode?: GameMode;
  streak: number;
  result: BrainScoreBreakdown;
  mistakeEvents?: MistakeEvent[];
  sessionSaveMessage?: string | null;
  sessionSaveStatus?: string | null;
  onExplainMistake?: (cellIndex: number) => CoachExplanation;
  onTryAnother: () => void;
  onTrainTomorrow?: () => void;
};

const metricContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.22,
    },
  },
};

const metricItem: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: "easeOut",
    },
  },
};

const modalViewportStyle = {
  "--result-modal-padding-top":
    "max(calc(4rem + clamp(0.75rem, 2vh, 1.25rem)), calc(env(safe-area-inset-top) + 4rem))",
  "--result-modal-padding-bottom":
    "max(clamp(1rem, 2vh, 1.25rem), env(safe-area-inset-bottom))",
  paddingTop: "var(--result-modal-padding-top)",
  paddingBottom: "var(--result-modal-padding-bottom)",
} as CSSProperties;

const modalContentStyle = {
  maxHeight:
    "calc(100dvh - var(--result-modal-padding-top) - var(--result-modal-padding-bottom))",
} as CSSProperties;

export function GameResultModal({
  isOpen,
  title,
  subtitle,
  elapsedSeconds,
  mistakes,
  hintsUsed,
  difficulty,
  focusPlan,
  isPro = false,
  trainingGoal,
  mode = "play",
  streak,
  result,
  mistakeEvents = [],
  sessionSaveMessage,
  sessionSaveStatus,
  onExplainMistake,
  onTryAnother,
  onTrainTomorrow,
}: GameResultModalProps) {
  const [isReviewingMistakes, setIsReviewingMistakes] = useState(false);
  const [activeMistakeExplanation, setActiveMistakeExplanation] = useState<{
    event: MistakeEvent;
    explanation: CoachExplanation;
  } | null>(null);
  const [mistakeAiCoachState, setMistakeAiCoachState] = useState<{
    error: string | null;
    eventId: string | null;
    isLoading: boolean;
    message: string | null;
  }>({
    error: null,
    eventId: null,
    isLoading: false,
    message: null,
  });
  const [aiCoachUsage, setAiCoachUsage] = useState<AiCoachUsageStatus>(() =>
    getAiCoachUsageStatus(false),
  );
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    const frameId = window.requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [activeMistakeExplanation, isOpen, isReviewingMistakes, mode]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const resultCopy = getBrainSharpnessResultCopy(result.brainScore);
  const isDaily = mode === "daily";
  const resultTitle = title ?? getSessionTitle(result.brainScore);
  const performanceInsight = getSessionPerformanceInsight({
    accuracy: result.accuracy,
    brainScore: result.brainScore,
    difficulty,
    elapsedSeconds,
    focusPlan,
    hintsUsed,
    mistakes,
    mode,
    streak,
    trainingGoal,
  });
  const focusInsight = getFocusInsight({
    accuracy: result.accuracy,
    brainScore: result.brainScore,
    difficulty,
    elapsedSeconds,
    focusPlan,
    hintsUsed,
    mistakes,
    mode,
    streak,
    trainingGoal,
  });
  const resultSubtitle =
    subtitle ??
    `${performanceInsight} ${isDaily ? "Come back tomorrow to keep the ritual warm." : "This session is now part of your training loop."}`;
  const saveCopy = getProgressionSaveCopy(sessionSaveStatus);
  const aiCoachUsageLabel = isPro ? getAiCoachUsageStatus(true).label : aiCoachUsage.label;
  const primaryCta =
    isDaily ? (
      <Button asChild type="button">
        <Link href="/leaderboard">
          <Trophy className="h-4 w-4" />
          View Rankings
        </Link>
      </Button>
    ) : (
      <Button onClick={onTryAnother} type="button">
        <RotateCw className="h-4 w-4" />
        Train Again
      </Button>
    );

  async function handleAskAiCoachForMistake(event: MistakeEvent, explanation: CoachExplanation) {
    const context = createMistakeCoachContext({
      brainSharpness: result.brainScore,
      deterministic: explanation,
      difficulty,
      event,
      focusPlan,
      hintsUsed,
      mistakes,
      trainingGoal,
    });

    setMistakeAiCoachState({
      error: null,
      eventId: event.id,
      isLoading: true,
      message: null,
    });

    const response = await requestAiCoachWithUsage({
      context,
      isPro,
    });

    setAiCoachUsage(response.usage);

    if (response.status === "limited") {
      setMistakeAiCoachState({
        error: null,
        eventId: event.id,
        isLoading: false,
        message: null,
      });
      setIsUpgradeOpen(true);
      return;
    }

    if (response.status === "fallback") {
      setMistakeAiCoachState({
        error: response.error,
        eventId: event.id,
        isLoading: false,
        message: null,
      });
      return;
    }

    setMistakeAiCoachState({
      error: null,
      eventId: event.id,
      isLoading: false,
      message: response.message,
    });
  }

  return (
    <motion.div
      animate={{ opacity: 1 }}
      aria-label="Puzzle completion result"
      aria-modal="true"
      className="fixed inset-0 z-[900] flex items-start justify-center overflow-y-auto overscroll-contain bg-background/84 px-3 backdrop-blur-xl sm:px-6"
      initial={{ opacity: 0 }}
      role="dialog"
      style={modalViewportStyle}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn(
          "relative z-[901] flex w-full max-w-4xl shrink-0 flex-col overflow-hidden rounded-lg border border-primary/25 bg-card shadow-[0_0_80px_rgb(129_140_248_/_0.16)]",
          isDaily && "border-warning/25 shadow-[0_0_90px_rgb(245_158_11_/_0.12)]",
        )}
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.975 }}
        style={modalContentStyle}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          animate={reduceMotion ? undefined : { opacity: [0.35, 0.62, 0.35] }}
          className={cn(
            "pointer-events-none absolute inset-x-10 top-0 h-px",
            isDaily ? "bg-warning/70" : "bg-primary/70",
          )}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="min-h-0 overflow-y-auto" ref={scrollContainerRef}>
          <div className="grid gap-7 border-b border-border/70 bg-secondary/30 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-9">
            <div className="flex flex-col justify-between gap-6">
              <div>
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
                    isDaily
                      ? "border-warning/30 bg-warning/10 text-warning"
                      : "border-success/30 bg-success/10 text-success",
                  )}
                  initial={{ opacity: 0, y: 6 }}
                  transition={{ delay: 0.1, duration: 0.24 }}
                >
                  <Medal className="h-3.5 w-3.5" />
                  {resultCopy.badge}
                </motion.div>
                <motion.h2
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl"
                  initial={{ opacity: 0, y: 10 }}
                  transition={{ delay: 0.16, duration: 0.28, ease: "easeOut" }}
                >
                  {resultTitle}
                </motion.h2>
                <motion.p
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base"
                  initial={{ opacity: 0, y: 10 }}
                  transition={{ delay: 0.22, duration: 0.28, ease: "easeOut" }}
                >
                  {resultSubtitle}
                </motion.p>
              </div>

              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "inline-flex w-fit items-center gap-2 rounded-md border px-3 py-2 text-sm",
                  isDaily
                    ? "border-warning/25 bg-warning/10 text-warning"
                    : "border-border/70 bg-background/45 text-muted-foreground",
                )}
                initial={{ opacity: 0, y: 8 }}
                transition={{ delay: 0.34, duration: 0.25, ease: "easeOut" }}
              >
                <Trophy className="h-4 w-4 text-warning" />
                {isDaily
                  ? "Today's clarity ritual is complete"
                  : `Faster than ${result.fasterThanPercent}% of players today`}
              </motion.div>
              {isDaily && (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="w-fit"
                  initial={{ opacity: 0, y: 8 }}
                  transition={{ delay: 0.39, duration: 0.25, ease: "easeOut" }}
                >
                  <StreakPill streak={streak} />
                </motion.div>
              )}
            </div>

            <motion.div
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "grid min-h-52 place-items-center rounded-lg border border-primary/25 bg-primary/10 p-5 text-center shadow-[inset_0_0_36px_rgb(129_140_248_/_0.08)] sm:min-h-56",
                isDaily &&
                  "border-warning/25 bg-warning/10 shadow-[inset_0_0_40px_rgb(245_158_11_/_0.09)]",
              )}
              initial={{ opacity: 0, scale: 0.94 }}
              transition={{ delay: 0.18, duration: 0.32, ease: "easeOut" }}
            >
              <div>
                <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-md border border-primary/30 bg-primary/15 text-primary">
                  <Gauge className="h-5 w-5" />
                </div>
                <div className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  Brain Sharpness
                </div>
                <div className="mt-2 font-display text-7xl font-semibold leading-none text-primary sm:text-8xl">
                  <CountUpScore value={result.brainScore} />
                </div>
                <div className="mt-2 text-xs text-muted-foreground">out of 100</div>
              </div>
            </motion.div>
          </div>

          {activeMistakeExplanation ? (
            <MistakeExplanation
              event={activeMistakeExplanation.event}
              aiCoachError={
                mistakeAiCoachState.eventId === activeMistakeExplanation.event.id
                  ? mistakeAiCoachState.error
                  : null
              }
              aiCoachMessage={
                mistakeAiCoachState.eventId === activeMistakeExplanation.event.id
                  ? mistakeAiCoachState.message
                  : null
              }
              aiCoachUsageLabel={aiCoachUsageLabel}
              explanation={activeMistakeExplanation.explanation}
              isPro={isPro}
              isAiCoachLoading={
                mistakeAiCoachState.eventId === activeMistakeExplanation.event.id &&
                mistakeAiCoachState.isLoading
              }
              onBack={() => setActiveMistakeExplanation(null)}
              onAskAiCoach={() =>
                handleAskAiCoachForMistake(
                  activeMistakeExplanation.event,
                  activeMistakeExplanation.explanation,
                )
              }
            />
          ) : isReviewingMistakes ? (
            <MistakeReview
              mistakeEvents={mistakeEvents}
              onBack={() => setIsReviewingMistakes(false)}
              onUpgradePatterns={() => setIsUpgradeOpen(true)}
              onExplainMistake={
                onExplainMistake
                  ? (event) =>
                      setActiveMistakeExplanation({
                        event,
                        explanation: onExplainMistake(event.cellIndex),
                      })
                  : undefined
              }
            />
          ) : (
            <motion.div
              animate="visible"
              className="grid gap-5 p-5 sm:p-7"
              initial="hidden"
              variants={metricContainer}
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <ResultMetric icon={Clock3} label="Focused time" value={formatTime(elapsedSeconds)} />
                <ResultMetric icon={Target} label="Accuracy" value={`${result.accuracy}%`} />
                <ResultMetric icon={ShieldCheck} label="Mistakes" value={mistakes.toString()} />
                <ResultMetric icon={Sparkles} label="Hints used" value={hintsUsed.toString()} />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <HighlightMetric icon={Zap} label="XP gained" tone="primary" value={`+${result.xpGained} XP`} />
                <HighlightMetric
                  icon={Flame}
                  label="Clarity streak"
                  tone={isDaily ? "warm" : "success"}
                  value={`${streak} day${streak === 1 ? "" : "s"}`}
                />
                <HighlightMetric
                  icon={CalendarClock}
                  label="Difficulty"
                  tone="secondary"
                  value={getDifficultyLabel(difficulty)}
                />
              </div>

              <FocusInsightCard
                focusInsight={focusInsight}
                focusPlan={focusPlan}
                performanceInsight={performanceInsight}
              />

              <ProgressionCard
                leaderboardCopy={mode === "daily" ? "View Rankings" : "City rank unlocks through Daily Challenge"}
                mode={mode}
                saveCopy={saveCopy}
                sessionSaveMessage={sessionSaveMessage}
                status={sessionSaveStatus}
                streak={streak}
                xpGained={result.xpGained}
              />

              <ProReportTeaser onUpgrade={() => setIsUpgradeOpen(true)} />

              <motion.div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" variants={metricItem}>
                {primaryCta}
                {mistakes > 0 && (
                  <Button
                    onClick={() => setIsReviewingMistakes(true)}
                    type="button"
                    variant="outline"
                  >
                    <ListChecks className="h-4 w-4" />
                    Review Mistakes
                  </Button>
                )}
                <Button asChild type="button" variant="outline">
                  <Link href="/profile">View Profile</Link>
                </Button>
                {mode === "daily" && <ComeBackTomorrowButton onTrainTomorrow={onTrainTomorrow} />}
              </motion.div>
            </motion.div>
          )}
        </div>
      </motion.div>
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        source="mistake-review"
      />
    </motion.div>
  );
}

function FocusInsightCard({
  focusInsight,
  focusPlan,
  performanceInsight,
}: {
  focusInsight: string;
  focusPlan?: string | null;
  performanceInsight: string;
}) {
  return (
    <motion.div
      className="rounded-lg border border-primary/25 bg-primary/10 p-4"
      variants={metricItem}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Focus insight
          </div>
          <p className="mt-3 text-sm leading-6 text-foreground">{focusInsight}</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{performanceInsight}</p>
        </div>
        <div className="rounded-md border border-primary/25 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
          {focusPlan ?? "Personal plan unavailable"}
        </div>
      </div>
    </motion.div>
  );
}

function ProgressionCard({
  leaderboardCopy,
  mode,
  saveCopy,
  sessionSaveMessage,
  status,
  streak,
  xpGained,
}: {
  leaderboardCopy: string;
  mode: GameMode;
  saveCopy: string;
  sessionSaveMessage?: string | null;
  status?: string | null;
  streak: number;
  xpGained: number;
}) {
  const isWarning = status === "signed_out" || status === "skipped" || status === "error";
  const isDaily = mode === "daily";

  return (
    <motion.div
      className="grid gap-3 rounded-lg border border-border/70 bg-background/45 p-4 sm:grid-cols-3"
      variants={metricItem}
    >
      <ProgressionLine icon={Zap} label="Progress" value={`+${xpGained} XP`} />
      <ProgressionLine
        icon={Flame}
        label="Streak"
        tone={isDaily ? "warm" : "default"}
        value={`${streak} day${streak === 1 ? "" : "s"}`}
      />
      <ProgressionLine icon={Trophy} label="Ranking" value={leaderboardCopy} />
      <div
        className={cn(
          "rounded-md border px-3 py-2 text-sm leading-6 sm:col-span-3",
          isWarning
            ? "border-warning/25 bg-warning/10 text-warning"
            : "border-success/25 bg-success/10 text-success",
        )}
      >
        {saveCopy}
        {sessionSaveMessage ? (
          <span className="ml-2 text-muted-foreground">{sessionSaveMessage}</span>
        ) : null}
      </div>
    </motion.div>
  );
}

function ProgressionLine({
  icon: Icon,
  label,
  tone = "default",
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  tone?: "default" | "warm";
  value: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border px-3 py-2",
        tone === "warm"
          ? "border-warning/25 bg-warning/10"
          : "border-border/70 bg-secondary/35",
      )}
    >
      <Icon className={cn("h-4 w-4", tone === "warm" ? "text-warning" : "text-primary")} />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}

function ProReportTeaser({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <motion.button
      className="rounded-lg border border-primary/20 bg-secondary/25 p-4 text-left transition hover:border-primary/35 hover:bg-secondary/35"
      onClick={onUpgrade}
      type="button"
      variants={metricItem}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Lock className="h-4 w-4" />
            Unlock weekly Brain Report
          </div>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Pro connects this result with your week: recurring mistakes, best focus window, and the
            next plan adjustment.
          </p>
        </div>
        <span className="text-xs font-medium text-primary">Preview Pro</span>
      </div>
    </motion.button>
  );
}

function MistakeReview({
  mistakeEvents,
  onBack,
  onExplainMistake,
  onUpgradePatterns,
}: {
  mistakeEvents: MistakeEvent[];
  onBack: () => void;
  onExplainMistake?: (event: MistakeEvent) => void;
  onUpgradePatterns: () => void;
}) {
  return (
    <motion.div
      animate="visible"
      className="grid gap-4 p-5 sm:p-7"
      initial="hidden"
      variants={metricContainer}
    >
      <motion.div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" variants={metricItem}>
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <ListChecks className="h-3.5 w-3.5" />
            Mistake review
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-normal">
            Review your thinking, calmly.
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            These moments become your next training edge. Review them as signals, not punishment.
          </p>
        </div>
        <Button onClick={onBack} type="button" variant="secondary">
          Back to result
        </Button>
      </motion.div>

      <div className="grid max-h-[46vh] gap-3 overflow-y-auto pr-1">
        {mistakeEvents.map((event) => (
          <motion.div
            className="rounded-lg border border-border/70 bg-background/45 p-4"
            key={event.id}
            variants={metricItem}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="font-display text-lg font-semibold">
                  Cell R{event.row} C{event.column}
                </div>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  You tried {event.attemptedNumber}; the clarity record for this cell is{" "}
                  {event.correctNumber}. This value conflicts with the solution for this cell.
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span className="rounded-md border border-border/70 bg-secondary/40 px-2 py-1">
                    Box {event.box}
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary/40 px-2 py-1">
                    {formatTime(event.elapsedSeconds)}
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary/40 px-2 py-1">
                    {getDifficultyLabel(event.difficulty)}
                  </span>
                </div>
              </div>
              {onExplainMistake && (
                <Button
                  onClick={() => onExplainMistake(event)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Brain className="h-4 w-4" />
                  Explain this cell
                </Button>
              )}
            </div>
          </motion.div>
        ))}
        {mistakeEvents.length === 0 && (
          <motion.div
            className="rounded-lg border border-border/70 bg-background/45 p-5 text-sm leading-6 text-muted-foreground"
            variants={metricItem}
          >
            Your mistake count was recorded before detailed events were available for this session.
          </motion.div>
        )}
      </div>

      <motion.button
        className="rounded-lg border border-primary/25 bg-primary/10 p-4 text-left transition hover:bg-primary/15"
        onClick={onUpgradePatterns}
        type="button"
        variants={metricItem}
      >
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Lock className="h-4 w-4" />
          Unlock recurring mistake patterns
        </div>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Pro connects today&apos;s mistakes across your training history, then shows the habits
          behind them.
        </p>
      </motion.button>
    </motion.div>
  );
}

function MistakeExplanation({
  aiCoachError,
  aiCoachMessage,
  aiCoachUsageLabel,
  event,
  explanation,
  isPro,
  isAiCoachLoading,
  onAskAiCoach,
  onBack,
}: {
  aiCoachError?: string | null;
  aiCoachMessage?: string | null;
  aiCoachUsageLabel: string;
  event: MistakeEvent;
  explanation: CoachExplanation;
  isPro: boolean;
  isAiCoachLoading: boolean;
  onAskAiCoach: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      animate="visible"
      className="grid gap-4 p-5 sm:p-7"
      initial="hidden"
      variants={metricContainer}
    >
      <motion.div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" variants={metricItem}>
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Brain className="h-3.5 w-3.5" />
            Explain this cell
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-normal">
            Cell R{event.row} C{event.column}: {event.correctNumber}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            You tried {event.attemptedNumber}. The correct value is {event.correctNumber}; here is
            the deterministic coach view for that cell.
          </p>
        </div>
        <Button onClick={onBack} type="button" variant="secondary">
          Back to mistakes
        </Button>
      </motion.div>

      <motion.div className="rounded-lg border border-primary/25 bg-primary/10 p-5" variants={metricItem}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Coach strategy
            </div>
            <div className="mt-2 font-display text-2xl font-semibold">{explanation.strategy}</div>
          </div>
          <div className="rounded-md border border-primary/25 bg-background/45 px-4 py-3 text-center">
            <div className="text-xs text-muted-foreground">Correct value</div>
            <div className="mt-1 font-display text-3xl font-semibold text-primary">
              {event.correctNumber}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{explanation.reasoning}</p>
      </motion.div>

      <motion.div className="rounded-lg border border-primary/25 bg-background/45 p-5" variants={metricItem}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <Brain className="h-4 w-4" />
              Hybrid AI Coach
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Ask for a calmer read on why this mistake happened and what to scan next.
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {isPro
                ? aiCoachUsageLabel
                : `${aiCoachUsageLabel}. Unlock unlimited coaching with Mindoku Pro.`}
            </p>
          </div>
          <Button disabled={isAiCoachLoading} onClick={onAskAiCoach} type="button" variant="secondary">
            {isAiCoachLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Brain className="h-4 w-4" />
            )}
            Ask AI Coach
          </Button>
        </div>

        {(aiCoachMessage || aiCoachError || isAiCoachLoading) && (
          <div className="mt-4 rounded-md border border-primary/20 bg-primary/10 p-3 text-sm leading-6 text-muted-foreground">
            {isAiCoachLoading
              ? "Reading the deterministic mistake context..."
              : aiCoachMessage ?? aiCoachError}
          </div>
        )}
      </motion.div>

      <motion.div className="grid gap-3 sm:grid-cols-3" variants={metricItem}>
        <ExplanationMetric label="Candidates" value={explanation.candidates.join(", ") || `${event.correctNumber}`} />
        <ExplanationMetric label="Row / Column" value={`R${event.row} / C${event.column}`} />
        <ExplanationMetric label="Box" value={event.box.toString()} />
      </motion.div>
    </motion.div>
  );
}

function ExplanationMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function CountUpScore({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    let frameId = 0;
    const startedAt = performance.now();
    const duration = 900;

    function tick(now: number) {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [reduceMotion, value]);

  return <>{reduceMotion ? value : displayValue}</>;
}

function ResultMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <motion.div className="rounded-lg border border-border/70 bg-secondary/50 p-4" variants={metricItem}>
      <Icon className="mb-3 h-4 w-4 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
    </motion.div>
  );
}

function HighlightMetric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: "primary" | "success" | "secondary" | "warm";
}) {
  const toneClass = {
    primary: "border-primary/25 bg-primary/10 text-primary",
    success: "border-success/25 bg-success/10 text-success",
    secondary: "border-border bg-secondary text-secondary-foreground",
    warm: "border-warning/25 bg-warning/10 text-warning",
  }[tone];

  return (
    <motion.div className="rounded-lg border border-border/70 bg-background/45 p-4" variants={metricItem}>
      <div className={cn("mb-3 grid h-9 w-9 place-items-center rounded-md border", toneClass)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </motion.div>
  );
}

function ComeBackTomorrowButton({ onTrainTomorrow }: { onTrainTomorrow?: () => void }) {
  if (onTrainTomorrow) {
    return (
      <Button onClick={onTrainTomorrow} type="button" variant="secondary">
        Come Back Tomorrow
        <ArrowRight className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button asChild type="button" variant="secondary">
      <Link href="/daily">
        Come Back Tomorrow
        <ArrowRight className="h-4 w-4" />
      </Link>
    </Button>
  );
}
