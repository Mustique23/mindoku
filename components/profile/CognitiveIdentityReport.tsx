"use client";

import {
  BarChart3,
  Brain,
  Clock3,
  Crown,
  Flame,
  Gauge,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  createCognitiveIdentityReport,
  type CognitiveIdentityReport as CognitiveIdentityReportModel,
} from "@/lib/scoring/clarityReport";
import type { GameSessionRow } from "@/lib/supabase/gameSessions";
import type { MindokuProfile } from "@/lib/supabase/profile";

export function CognitiveIdentityReport({
  onUpgrade,
  profile,
  sessions,
}: {
  onUpgrade: () => void;
  profile: MindokuProfile;
  sessions: GameSessionRow[];
}) {
  const report = createCognitiveIdentityReport(profile, sessions);

  return (
    <Card className="overflow-hidden border-primary/25 shadow-[0_0_70px_rgb(129_140_248_/_0.10)]">
      <CardContent className="p-0">
        <div className="grid gap-6 border-b border-border/70 bg-primary/10 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Cognitive Identity</Badge>
              <Badge variant={profile.is_pro ? "success" : "secondary"}>
                {profile.is_pro ? "Pro active" : "Pro preview"}
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-4xl">
              {report.identityName}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              {report.identitySummary}
            </p>
          </div>

          <div className="rounded-lg border border-primary/25 bg-background/45 p-5 text-center">
            <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
              <Gauge className="h-5 w-5" />
            </div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Clarity score
            </div>
            <div className="mt-2 font-display text-6xl font-semibold text-primary">
              {report.clarityScore}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">weekly signal</div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ReportStat icon={Brain} label="Avg Brain Sharpness" value={report.weeklyAverageBrainSharpness || "N/A"} />
            <ReportStat icon={Target} label="Avg accuracy" value={report.weeklyAccuracy ? `${report.weeklyAccuracy}%` : "N/A"} />
            <ReportStat icon={Flame} label="Consistency" value={report.focusConsistency} />
            <ReportStat icon={Clock3} label="Weekly time" value={`${report.weeklyMinutes} min`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <WeeklyTrend report={report} />

            <div className="grid gap-3">
              <IdentitySignal
                icon={Moon}
                label="Best cognitive window"
                value={report.bestCognitiveWindow}
              />
              <IdentitySignal
                icon={ShieldCheck}
                label="Recurring pattern"
                value={report.recurringPattern}
              />
              <IdentitySignal icon={Sparkles} label="Next plan" value={report.nextPlan} />
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="rounded-lg border border-border/70 bg-background/45 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <TrendingUp className="h-4 w-4" />
                Weekly Clarity Report
              </div>
              <div className="mt-4 grid gap-3">
                {report.insights.map((insight) => (
                  <div
                    className="rounded-md border border-border/70 bg-secondary/35 px-3 py-2 text-sm leading-6 text-muted-foreground"
                    key={insight}
                  >
                    {insight}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-primary/25 bg-primary/10 p-4 text-left">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Lock className="h-4 w-4" />
                {profile.is_pro ? "Pro report" : "Pro unlock"}
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold">
                {profile.is_pro ? "Adaptive weekly coaching active" : "Adaptive weekly coaching"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {profile.is_pro
                  ? "Your saved sessions now feed the full Pro clarity layer: weekly reports, deeper mistake intelligence, and plan adjustments."
                  : "This preview uses your saved sessions. Pro later turns it into full weekly reports, deeper mistake intelligence, and plan adjustments."}
              </p>
              {profile.is_pro ? (
                <Button className="mt-4 w-full" disabled type="button" variant="outline">
                  Pro active
                </Button>
              ) : (
                <Button className="mt-4 w-full" onClick={onUpgrade} type="button">
                  <Crown className="h-4 w-4" />
                  Preview Pro
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-success/20 bg-success/10 p-4 text-sm leading-6 text-muted-foreground">
            <span className="font-medium text-success">Training edge:</span> {report.trainingEdge}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function WeeklyTrend({ report }: { report: CognitiveIdentityReportModel }) {
  const maxScore = Math.max(...report.weeklyTrend.map((day) => day.score), 1);

  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium">
            <BarChart3 className="h-4 w-4 text-primary" />
            Seven-day clarity signal
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Derived from saved Focus Mode and Daily Challenge sessions.
          </p>
        </div>
        <Badge variant="secondary">
          {formatDelta(report.brainSharpnessDelta)}
        </Badge>
      </div>

      <div className="mt-5 grid h-44 grid-cols-7 items-end gap-2">
        {report.weeklyTrend.map((day, index) => (
          <div className="grid h-full items-end gap-2" key={`${day.day}-${index}`}>
            <div className="flex h-full items-end rounded-md bg-secondary/45 p-1">
              <div
                className="w-full rounded-sm bg-primary/70"
                style={{ height: `${Math.max(10, (day.score / maxScore) * 100)}%` }}
              />
            </div>
            <div className="text-center text-[11px] text-muted-foreground">{day.day}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <Icon className="mb-3 h-4 w-4 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function IdentitySignal({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-secondary/35 p-4">
      <Icon className="mb-3 h-4 w-4 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-lg font-semibold">{value}</div>
    </div>
  );
}

function formatDelta(value: number) {
  if (value > 0) {
    return `+${value}`;
  }

  return value.toString();
}
