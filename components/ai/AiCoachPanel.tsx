"use client";

import { Brain, Crown, Lightbulb, Loader2, ScanSearch, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CoachExplanation } from "@/lib/sudoku/coach";
import { cn } from "@/lib/utils";

type AiCoachPanelProps = {
  aiCoachError?: string | null;
  aiCoachMessage?: string | null;
  aiCoachUsageLabel?: string;
  explanation: CoachExplanation | null;
  hasSelectedCell: boolean;
  isPro?: boolean;
  isAiCoachLoading?: boolean;
  isComplete: boolean;
  onAskAiCoach?: () => void;
  onExplain: () => void;
  onUseHint: () => void;
};

export function AiCoachPanel({
  aiCoachError,
  aiCoachMessage,
  aiCoachUsageLabel,
  explanation,
  hasSelectedCell,
  isPro = false,
  isAiCoachLoading,
  isComplete,
  onAskAiCoach,
  onExplain,
  onUseHint,
}: AiCoachPanelProps) {
  return (
    <Card className="overflow-hidden border-primary/25">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>AI Coach</CardTitle>
              <CardDescription>Deterministic reasoning, no answer machine.</CardDescription>
            </div>
          </div>
          <Badge variant="secondary">
            <Crown className="h-3.5 w-3.5" />
            Pro-ready
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <AiCoachContent
          aiCoachError={aiCoachError}
          aiCoachMessage={aiCoachMessage}
          aiCoachUsageLabel={aiCoachUsageLabel}
          explanation={explanation}
          hasSelectedCell={hasSelectedCell}
          isPro={isPro}
          isAiCoachLoading={isAiCoachLoading}
          isComplete={isComplete}
          onAskAiCoach={onAskAiCoach}
          onExplain={onExplain}
          onUseHint={onUseHint}
        />
      </CardContent>
    </Card>
  );
}

export function AiCoachContent({
  aiCoachError,
  aiCoachMessage,
  aiCoachUsageLabel = "3 free AI coaching sessions today",
  explanation,
  hasSelectedCell,
  isPro = false,
  isAiCoachLoading = false,
  isComplete,
  onAskAiCoach,
  onExplain,
  onUseHint,
}: AiCoachPanelProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-border/70 bg-background/45 p-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4 shrink-0 text-primary" />
          Good question. Let&apos;s narrow it down logically.
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Select a cell, then ask for an explanation. I&apos;ll look for singles before suggesting a
          hint.
        </p>
      </div>

      {explanation ? (
        <CoachExplanationView explanation={explanation} />
      ) : (
        <div className="rounded-md border border-dashed border-border/80 bg-secondary/25 p-3 text-sm leading-6 text-muted-foreground">
          No coaching step yet. Choose a cell and I&apos;ll scan its row, column, and box.
        </div>
      )}

      {(aiCoachMessage || aiCoachError || isAiCoachLoading) && (
        <div className="rounded-md border border-primary/25 bg-primary/10 p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            {isAiCoachLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Brain className="h-4 w-4" />
            )}
            AI Coach
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {isAiCoachLoading
              ? "Reading the deterministic scan..."
              : aiCoachMessage ?? aiCoachError}
          </p>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Button disabled={!hasSelectedCell || isComplete} onClick={onExplain} type="button">
          <ScanSearch className="h-4 w-4" />
          Explain
        </Button>
        {onAskAiCoach && (
          <Button
            disabled={!hasSelectedCell || isComplete || isAiCoachLoading}
            onClick={onAskAiCoach}
            type="button"
            variant="secondary"
          >
            {isAiCoachLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Brain className="h-4 w-4" />
            )}
            Ask AI Coach
          </Button>
        )}
        <Button disabled={isComplete} onClick={onUseHint} type="button" variant="outline">
          <Lightbulb className="h-5 w-5" />
          Use hint instead
        </Button>
      </div>

      <div className="text-xs leading-5 text-muted-foreground">
        {isPro
          ? aiCoachUsageLabel
          : `${aiCoachUsageLabel}. Unlock unlimited coaching with Mindoku Pro.`}
      </div>
    </div>
  );
}

export function CoachExplanationView({ explanation }: { explanation: CoachExplanation }) {
  return (
    <div
      className={cn(
        "rounded-md border p-3",
        explanation.tone === "success" && "border-success/35 bg-success/10",
        explanation.tone === "warning" && "border-destructive/35 bg-destructive/10",
        explanation.tone === "neutral" && "border-border/70 bg-secondary/30",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={
            explanation.tone === "success"
              ? "success"
              : explanation.tone === "warning"
                ? "warning"
                : "secondary"
          }
        >
          {explanation.strategy}
        </Badge>
        {explanation.determinedValue && (
          <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
            Logical value: {explanation.determinedValue}
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">{explanation.reasoning}</p>

      <div className="mt-4">
        <div className="mb-2 text-xs font-medium text-muted-foreground">Candidates</div>
        {explanation.candidates.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {explanation.candidates.map((candidate) => (
              <span
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-md border text-sm font-semibold",
                  candidate === explanation.determinedValue
                    ? "border-success/40 bg-success/15 text-success"
                    : "border-primary/30 bg-primary/10 text-primary",
                )}
                key={candidate}
              >
                {candidate}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">No candidate list for this state.</p>
        )}
      </div>
    </div>
  );
}
