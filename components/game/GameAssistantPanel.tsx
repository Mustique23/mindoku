"use client";

import { useState } from "react";
import { Brain, Crown, Lightbulb, SlidersHorizontal } from "lucide-react";

import { AiCoachContent } from "@/components/ai/AiCoachPanel";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CoachExplanation } from "@/lib/sudoku/coach";
import type { SudokuValue } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";

type AssistantTab = "session" | "coach" | "lens";

type GameAssistantPanelProps = {
  aiCoachError?: string | null;
  aiCoachMessage?: string | null;
  aiCoachUsageLabel?: string;
  coachExplanation: CoachExplanation | null;
  difficultyControl: React.ReactNode;
  hasSelectedCell: boolean;
  isPro?: boolean;
  isAiCoachLoading?: boolean;
  isComplete: boolean;
  lensCandidates: SudokuValue[];
  lensMessage: string;
  onAskAiCoach?: () => void;
  onExplain: () => void;
  onUseHint: () => void;
  sessionControls: React.ReactNode;
  statusLabel: string;
  title: string;
};

const tabs: Array<{
  id: AssistantTab;
  label: string;
  icon: typeof SlidersHorizontal;
}> = [
  {
    id: "session",
    label: "Session",
    icon: SlidersHorizontal,
  },
  {
    id: "coach",
    label: "Coach",
    icon: Brain,
  },
  {
    id: "lens",
    label: "Lens",
    icon: Lightbulb,
  },
];

export function GameAssistantPanel({
  aiCoachError,
  aiCoachMessage,
  aiCoachUsageLabel,
  coachExplanation,
  difficultyControl,
  hasSelectedCell,
  isPro = false,
  isAiCoachLoading,
  isComplete,
  lensCandidates,
  lensMessage,
  onAskAiCoach,
  onExplain,
  onUseHint,
  sessionControls,
  statusLabel,
  title,
}: GameAssistantPanelProps) {
  const [activeTab, setActiveTab] = useState<AssistantTab>("session");
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden border-primary/20">
        <CardHeader className="p-3 pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant={isComplete ? "success" : "secondary"}>{statusLabel}</Badge>
                {isPro ? (
                  <Badge variant="success">
                    <Crown className="h-3.5 w-3.5" />
                    Pro unlimited
                  </Badge>
                ) : (
                  <button
                    className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                    onClick={() => setIsUpgradeOpen(true)}
                    type="button"
                  >
                    <Crown className="h-3.5 w-3.5 shrink-0 text-primary" />
                    Pro-ready
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-border/70 bg-background/45 p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  className={cn(
                    "inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                    isActive &&
                      "bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground",
                  )}
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="p-3 pt-0">
          {activeTab === "session" && (
            <div className="space-y-3">
              {difficultyControl}
              {sessionControls}
            </div>
          )}

          {activeTab === "coach" && (
            <div className="space-y-3">
              <AiCoachContent
                aiCoachError={aiCoachError}
                aiCoachMessage={aiCoachMessage}
                aiCoachUsageLabel={aiCoachUsageLabel}
                explanation={coachExplanation}
                hasSelectedCell={hasSelectedCell}
                isPro={isPro}
                isAiCoachLoading={isAiCoachLoading}
                isComplete={isComplete}
                onAskAiCoach={onAskAiCoach}
                onExplain={onExplain}
                onUseHint={onUseHint}
              />
              {!isPro && (
                <button
                  className="w-full rounded-md border border-primary/25 bg-primary/10 p-3 text-left transition hover:bg-primary/15"
                  onClick={() => setIsUpgradeOpen(true)}
                  type="button"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    <Crown className="h-4 w-4" />
                    {aiCoachUsageLabel ?? "3 free AI coaching sessions today"}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Unlock unlimited coaching with Mindoku Pro, deeper mistake intelligence, and
                    weekly clarity reports.
                  </p>
                </button>
              )}
            </div>
          )}

          {activeTab === "lens" && <CandidateLensContent candidates={lensCandidates} message={lensMessage} />}
        </CardContent>
      </Card>
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        source="coach"
      />
    </>
  );
}

function CandidateLensContent({
  candidates,
  message,
}: {
  candidates: SudokuValue[];
  message: string;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-border/70 bg-background/45 p-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Lightbulb className="h-4 w-4 text-primary" />
          Candidate Lens
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Compare possible numbers before committing to a move.
        </p>
      </div>

      {candidates.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {candidates.map((candidate) => (
            <span
              className="grid h-10 w-10 place-items-center rounded-md border border-primary/30 bg-primary/10 text-sm font-semibold text-primary"
              key={candidate}
            >
              {candidate}
            </span>
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-border/80 bg-secondary/25 p-3 text-sm leading-6 text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
