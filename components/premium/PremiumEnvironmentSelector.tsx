"use client";

import { Check, ChevronDown, Crown, Lock, Palette } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { premiumEnvironments } from "@/lib/premium/environments";
import { usePremiumEnvironment } from "@/lib/premium/usePremiumEnvironment";
import { cn } from "@/lib/utils";

export function PremiumEnvironmentSelector({
  collapsible = false,
  compact = false,
  defaultCollapsed = false,
  isPro,
  onUpgrade,
}: {
  collapsible?: boolean;
  compact?: boolean;
  defaultCollapsed?: boolean;
  isPro: boolean;
  onUpgrade: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(!defaultCollapsed);
  const { hasHydrated, selectedEnvironmentId, setEnvironment } = usePremiumEnvironment(isPro);
  const shouldShowGrid = !collapsible || isExpanded;

  return (
    <Card className={cn("overflow-hidden", compact && "border-primary/20 bg-background/35")}>
      <CardContent className={cn("p-5", compact && "p-3")}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isPro ? "success" : "secondary"}>
                {isPro ? "Pro active" : "Pro environments"}
              </Badge>
              {!isPro && (
                <Badge className="border-warning/30 bg-warning/10 text-warning" variant="secondary">
                  Preview
                </Badge>
              )}
            </div>
            <h2 className={cn("mt-3 font-display font-semibold tracking-normal", compact ? "text-lg" : "text-2xl")}>
              Premium focus environments
            </h2>
            {!compact && (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Calm board atmospheres for different training rituals.
              </p>
            )}
          </div>
          {collapsible && (
            <Button onClick={() => setIsExpanded((value) => !value)} type="button" variant="outline">
              <ChevronDown className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-180")} />
              {isExpanded ? "Hide" : "Open"}
            </Button>
          )}
          {!isPro && !compact && (
            <Button onClick={onUpgrade} type="button" variant="outline">
              <Crown className="h-4 w-4" />
              Unlock Pro
            </Button>
          )}
        </div>

        {compact && !shouldShowGrid && (
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {isPro
              ? "Choose a calmer board atmosphere after the keypad."
              : "Preview Pro focus environments after the keypad."}
          </p>
        )}

        {shouldShowGrid && (
        <div className={cn("mt-4 grid gap-3", compact ? "grid-cols-1" : "sm:grid-cols-2 xl:grid-cols-4")}>
          {premiumEnvironments.map((environment) => {
            const isLocked = environment.isPremium && !isPro;
            const isSelected =
              hasHydrated &&
              selectedEnvironmentId === environment.id &&
              (!environment.isPremium || isPro);

            return (
              <button
                className={cn(
                  "group rounded-lg border border-border/70 bg-background/45 p-3 text-left transition hover:border-primary/35 hover:bg-secondary/35",
                  isSelected && "border-primary/45 bg-primary/10",
                  isLocked && "hover:border-warning/35 hover:bg-warning/10",
                )}
                key={environment.id}
                onClick={() => {
                  if (isLocked) {
                    onUpgrade();
                    return;
                  }

                  setEnvironment(environment.id);
                }}
                type="button"
              >
                <div className={cn("relative h-16 overflow-hidden rounded-md border border-white/10", environment.previewClass)}>
                  <div className="absolute inset-x-3 bottom-3 grid grid-cols-9 gap-0.5 opacity-80">
                    {Array.from({ length: 27 }).map((_, index) => (
                      <span className="h-1 rounded-full bg-white/35" key={index} />
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Palette className="h-3.5 w-3.5 text-primary" />
                      {environment.name}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {environment.description}
                    </p>
                    <div className="mt-2 text-[11px] font-medium text-muted-foreground">
                      {environment.accent}
                    </div>
                  </div>
                  {isSelected ? (
                    <Check className="h-4 w-4 shrink-0 text-success" />
                  ) : isLocked ? (
                    <Lock className="h-4 w-4 shrink-0 text-warning" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
        )}
      </CardContent>
    </Card>
  );
}
