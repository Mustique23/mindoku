"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Check,
  Circle,
  Clock3,
  Crown,
  Flame,
  Gauge,
  Layers3,
  Lock,
  Medal,
  Moon,
  ShieldCheck,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { PremiumEnvironmentSelector } from "@/components/premium/PremiumEnvironmentSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";
import { cardReveal, pageReveal } from "@/lib/motion/presets";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const freeFeatures = [
  "Daily Challenge",
  "Focus Mode",
  "Basic Brain Sharpness",
  "City leaderboard",
  "Basic AI Coach",
  "Basic profile history",
];

const proFeatures = [
  "Unlimited AI Coach",
  "Personal Brain Report",
  "Advanced mistake intelligence",
  "Full training history",
  "Weekly Clarity Report",
  "Personalized Focus Plans",
  "Streak Freeze",
  "Premium Focus Environments",
  "Elite difficulty challenges",
  "Puzzle DNA / share card",
];

const trainingGoals = ["Focus", "Logic", "Speed", "Patience", "Stop doomscrolling", "Competition"];
const distractionWindows = ["Morning", "Afternoon", "Evening", "Before studying/work", "After scrolling"];
const recommendedPlans = [
  "7-day Focus Reset",
  "10-minute Morning Sharpness",
  "No-Hint Discipline Track",
  "Competitive Clarity Track",
];

export function MindokuProPage() {
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeInitialView, setUpgradeInitialView] = useState<"regular" | "founder">("regular");
  const [isPro, setIsPro] = useState(false);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;

    const client = supabase;

    async function loadProStatus() {
      const { data: sessionData } = await client.auth.getSession();
      const userId = sessionData.session?.user.id;

      if (!userId) {
        return;
      }

      const { data } = await client
        .from("profiles")
        .select("is_pro")
        .eq("id", userId)
        .maybeSingle<{ is_pro: boolean | null }>();

      if (isMounted) {
        setIsPro(data?.is_pro ?? false);
      }
    }

    void loadProStatus();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  return (
    <PageShell className="relative isolate max-w-7xl overflow-hidden pb-24 pt-8">
      <MindokuAtmosphere mode="premium" />
      <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
      <motion.section
        className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:py-14"
        variants={cardReveal}
      >
        <div>
          <Badge>Mindoku Pro</Badge>
          <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
            Train your focus like a skill.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Mindoku Pro turns Sudoku into a personalized cognitive training system with deeper AI
            coaching, mistake intelligence, focus plans, and weekly clarity reports.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isPro ? (
              <Button asChild size="lg" variant="secondary">
                <Link href="/profile">
                  <Crown className="h-4 w-4" />
                  Pro active
                </Link>
              </Button>
              ) : (
                <Button onClick={() => openUpgradeModal("regular")} size="lg" type="button">
                  <Crown className="h-4 w-4" />
                  Upgrade to Pro
                </Button>
            )}
            <Button asChild size="lg" variant="outline">
              <Link href="/daily">
                Start with Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <IdentitySignal icon={Clock3} label="10-minute ritual" value="Replace the scroll loop" />
            <IdentitySignal icon={Gauge} label="Brain Sharpness" value="Track clarity daily" />
            <IdentitySignal icon={ShieldCheck} label="Calm pressure" value="Compete without noise" />
          </div>
        </div>

        <HeroSystemCard onUpgrade={() => openUpgradeModal("regular")} />
      </motion.section>

      <motion.section className="grid gap-4 py-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-stretch" variants={cardReveal}>
        <PlanColumn
          description="Free gives you the daily ritual and the first read on your sharpness."
          features={freeFeatures}
          icon={Circle}
          title="Free"
          tone="free"
        />
        <PlanColumn
          description="Pro helps you understand the pattern behind your focus, mistakes, and progress. Regular price: $5/month. Limited founder offer: $2/month."
          features={proFeatures}
          icon={Crown}
          title="Pro"
          tone="pro"
          isActive={isPro}
          onUpgrade={() => openUpgradeModal("regular")}
        />
      </motion.section>

      <motion.section className="py-8" variants={cardReveal}>
        <PremiumEnvironmentSelector
          isPro={isPro}
          onUpgrade={() => openUpgradeModal("regular")}
        />
      </motion.section>

      <motion.section className="grid gap-4 py-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start" variants={cardReveal}>
        <div>
          <Badge variant="secondary">Personalization preview</Badge>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-4xl">
            Personalization starts free.
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Build a basic clarity plan now. Pro can later deepen it with adaptive reports, richer
            history, and more precise recommendations.
          </p>
          <Button asChild className="mt-5" variant="outline">
            <Link href="/onboarding">
              Personalize your plan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <OnboardingStep
            eyebrow="Step 1"
            items={trainingGoals}
            selected="Focus"
            title="What do you want to train?"
          />
          <OnboardingStep
            eyebrow="Step 2"
            items={distractionWindows}
            selected="After scrolling"
            title="When do you feel distracted?"
          />
          <OnboardingStep
            eyebrow="Step 3"
            items={recommendedPlans}
            selected="7-day Focus Reset"
            title="Your recommended plan"
          />
        </div>
      </motion.section>

      <motion.section className="grid gap-4 py-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-stretch" variants={cardReveal}>
        <WeeklyReportMock />
        <div className="grid gap-4">
          <PremiumTeaser
            icon={Brain}
            title="Advanced mistake intelligence"
            text="Mindoku Pro turns wrong turns into recurring patterns: rushing after an error, weak box scanning, or overusing notes."
          />
          <PremiumTeaser
            icon={Moon}
            title="Premium Focus Environments"
            text="Calm board treatments, lower-friction training surfaces, and ritual-first sessions designed for repeat use."
          />
          <PremiumTeaser
            icon={Trophy}
            title="Elite difficulty challenges"
            text="More demanding training blocks for players who want pressure, discipline, and a sharper clarity record."
          />
        </div>
      </motion.section>

      <motion.section className="py-8" variants={cardReveal}>
        <div className="overflow-hidden rounded-lg border border-primary/25 bg-card shadow-[0_0_90px_rgb(129_140_248_/_0.12)]">
          <div className="grid gap-6 border-b border-border/70 bg-secondary/25 p-6 sm:p-8 lg:grid-cols-[1fr_300px] lg:items-center">
            <div>
              <Badge>{isPro ? "Pro active" : "Limited founder offer"}</Badge>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
                Replace one restless habit with a clearer ritual.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Mindoku Pro is the paid layer for personalization, reports, coaching, and focus
                environments. Checkout is real when Stripe prices are configured.
              </p>
            </div>
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-5">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Founder pricing
              </div>
              <div className="mt-2 flex items-end gap-3">
                <span className="font-display text-2xl font-semibold text-muted-foreground line-through">
                  $5
                </span>
                <span className="font-display text-5xl font-semibold text-warning">$2</span>
              </div>
              <div className="mt-1 text-sm text-muted-foreground">per month, limited offer</div>
              {isPro ? (
                <Button asChild className="mt-5 w-full" variant="secondary">
                  <Link href="/profile">Pro active</Link>
                </Button>
              ) : (
                <Button className="mt-5 w-full" onClick={() => openUpgradeModal("founder")} type="button">
                  Claim founder offer
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.section>
      </motion.div>

      <UpgradeModal
        initialView={upgradeInitialView}
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        source="pro-page"
      />
    </PageShell>
  );

  function openUpgradeModal(initialView: "regular" | "founder") {
    setUpgradeInitialView(initialView);
    setIsUpgradeOpen(true);
  }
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
    <div className="rounded-lg border border-border/70 bg-card/70 p-4">
      <Icon className="mb-3 h-4 w-4 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}

function HeroSystemCard({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <Card className="overflow-hidden border-primary/25 bg-card/90 shadow-[0_0_80px_rgb(129_140_248_/_0.12)]">
      <CardContent className="p-0">
        <div className="border-b border-border/70 bg-secondary/25 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Personal system
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">7-day Focus Reset</div>
            </div>
            <div className="grid h-11 w-11 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
              <Brain className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5">
          <div className="grid grid-cols-7 gap-1.5">
            {[82, 76, 88, 91, 84, 94, 97].map((value, index) => (
              <div className="grid gap-2" key={index}>
                <div className="flex h-28 items-end rounded-md bg-secondary/45 p-1">
                  <div
                    className="w-full rounded-sm bg-primary/70"
                    style={{ height: `${Math.max(18, value)}%` }}
                  />
                </div>
                <div className="text-center text-[11px] text-muted-foreground">{value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-2">
            <SystemLine icon={Target} label="Mistake pattern" value="Rushes after first miss" />
            <SystemLine icon={Zap} label="Best window" value="Morning sessions" />
            <SystemLine icon={Flame} label="Streak guard" value="1 freeze available" />
          </div>

          <Button onClick={onUpgrade} type="button" variant="outline">
            View Pro system
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SystemLine({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-background/45 px-3 py-2">
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" />
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function PlanColumn({
  description,
  features,
  icon: Icon,
  isActive = false,
  onUpgrade,
  title,
  tone,
}: {
  description: string;
  features: string[];
  icon: typeof Brain;
  isActive?: boolean;
  onUpgrade?: () => void;
  title: string;
  tone: "free" | "pro";
}) {
  const isPro = tone === "pro";

  return (
    <Card className={cn("overflow-hidden", isPro && "border-primary/35 shadow-[0_0_70px_rgb(129_140_248_/_0.12)]")}>
      <CardContent className="p-0">
        <div className={cn("border-b border-border/70 p-5", isPro ? "bg-primary/10" : "bg-secondary/25")}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="font-display text-2xl font-semibold">{title}</h2>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
            </div>
            {isPro && <Badge variant="success">{isActive ? "Active" : "Recommended"}</Badge>}
          </div>
        </div>
        <div className="grid gap-3 p-5">
          {features.map((feature) => (
            <div className="flex items-start gap-3 text-sm" key={feature}>
              {isPro ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              ) : (
                <Circle className="mt-1 h-3 w-3 shrink-0 text-muted-foreground" />
              )}
              <span className={isPro ? "text-foreground" : "text-muted-foreground"}>{feature}</span>
            </div>
          ))}
          {isPro && !isActive && (
            <Button className="mt-3" onClick={onUpgrade} type="button">
              Upgrade to Pro
            </Button>
          )}
          {isPro && isActive && (
            <Button asChild className="mt-3" variant="secondary">
              <Link href="/profile">Pro active</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function OnboardingStep({
  eyebrow,
  items,
  selected,
  title,
}: {
  eyebrow: string;
  items: string[];
  selected: string;
  title: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {eyebrow}
        </div>
        <h3 className="mt-2 font-display text-xl font-semibold">{title}</h3>
        <div className="mt-5 flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              className={cn(
                "rounded-md border px-3 py-2 text-xs font-medium",
                item === selected
                  ? "border-primary/40 bg-primary/15 text-primary"
                  : "border-border/70 bg-secondary/35 text-muted-foreground",
              )}
              key={item}
            >
              {item}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function WeeklyReportMock() {
  return (
    <Card className="overflow-hidden border-primary/25">
      <CardContent className="p-0">
        <div className="border-b border-border/70 bg-secondary/25 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge>Weekly Clarity Report</Badge>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal">
                Your focus has a pattern.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                Pro reports translate sessions into useful self-knowledge, then recommend what to
                train next.
              </p>
            </div>
            <div className="rounded-lg border border-primary/25 bg-primary/10 p-4 text-center">
              <div className="text-xs text-muted-foreground">Clarity score</div>
              <div className="mt-1 font-display text-5xl font-semibold text-primary">87</div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <ReportMetric icon={BarChart3} label="Accuracy trend" value="+6%" />
            <ReportMetric icon={Flame} label="Focus consistency" value="5 of 7 days" />
            <ReportMetric icon={Layers3} label="Recurring mistake pattern" value="Rushing after first miss" />
            <ReportMetric icon={Clock3} label="Best cognitive window" value="8:00 to 10:00" />
          </div>

          <div className="grid gap-3">
            <InsightLine text="You tend to rush after the first mistake." />
            <InsightLine text="Your box scanning improved this week." />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ReportMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/45 p-4">
      <Icon className="mb-3 h-4 w-4 text-primary" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function InsightLine({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-success/20 bg-success/10 p-4 text-sm leading-6">
      <Medal className="mt-0.5 h-4 w-4 shrink-0 text-success" />
      <span>{text}</span>
    </div>
  );
}

function PremiumTeaser({
  icon: Icon,
  text,
  title,
}: {
  icon: typeof Brain;
  text: string;
  title: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-primary">
              <Lock className="h-3.5 w-3.5" />
              Pro preview
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
