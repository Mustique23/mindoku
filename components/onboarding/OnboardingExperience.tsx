"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  Clock3,
  Flame,
  Gauge,
  Loader2,
  Moon,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";
import {
  dailyMinuteOptions,
  distractionWindowOptions,
  getFocusPlanRecommendation,
  isDailyMinutes,
  isDistractionWindow,
  isTrainingGoal,
  trainingGoalOptions,
  type DailyMinutes,
  type DistractionWindow,
  type OnboardingAnswers,
  type TrainingGoal,
} from "@/lib/onboarding/personalization";
import { cardReveal, pageReveal } from "@/lib/motion/presets";
import { createSupabaseBrowserClient, getSupabaseSetupMessage } from "@/lib/supabase/client";
import { isCompleteProfile, type MindokuProfile } from "@/lib/supabase/profile";
import { cn } from "@/lib/utils";

const goalIcons: Record<TrainingGoal, LucideIcon> = {
  Focus: Target,
  "Logical thinking": Brain,
  Speed: Zap,
  Patience: Moon,
  "Stop doomscrolling": Sparkles,
  Competition: Flame,
};

const distractionIcons: Record<DistractionWindow, LucideIcon> = {
  Morning: Sparkles,
  Afternoon: Gauge,
  Evening: Moon,
  "Before studying/work": ShieldCheck,
  "After scrolling": Flame,
};

const defaultAnswers: OnboardingAnswers = {
  trainingGoal: "Focus",
  distractionWindow: "After scrolling",
  dailyMinutes: 10,
};

export function OnboardingExperience() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<MindokuProfile | null>(null);
  const [answers, setAnswers] = useState<OnboardingAnswers>(defaultAnswers);
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(() => Boolean(supabase));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const recommendation = getFocusPlanRecommendation(answers);
  const progress = ((step + 1) / 4) * 100;

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const client = supabase;
    let isMounted = true;

    async function loadIdentity() {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();

      if (!isMounted) {
        return;
      }

      if (sessionError) {
        setMessage(sessionError.message);
      }

      setSession(sessionData.session);

      if (!sessionData.session?.user.id) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await client
        .from("profiles")
        .select(
          "id, username, city, rating, streak_days, is_pro, training_goal, distraction_window, daily_minutes, focus_plan, recommended_difficulty, onboarding_completed, onboarding_completed_at, created_at, updated_at",
        )
        .eq("id", sessionData.session.user.id)
        .maybeSingle();

      if (!isMounted) {
        return;
      }

      if (error) {
        setMessage("Your profile loaded, but personalization is not ready yet. Run the profile onboarding SQL and try again.");
        setIsLoading(false);
        return;
      }

      const typedProfile = data as MindokuProfile | null;
      setProfile(typedProfile);

      if (typedProfile) {
        setAnswers({
          trainingGoal: isTrainingGoal(typedProfile.training_goal)
            ? typedProfile.training_goal
            : defaultAnswers.trainingGoal,
          distractionWindow: isDistractionWindow(typedProfile.distraction_window)
            ? typedProfile.distraction_window
            : defaultAnswers.distractionWindow,
          dailyMinutes: isDailyMinutes(typedProfile.daily_minutes)
            ? typedProfile.daily_minutes
            : defaultAnswers.dailyMinutes,
        });
      }

      setIsLoading(false);
    }

    void loadIdentity();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  async function saveOnboarding(destination: "/daily" | "/play") {
    if (!supabase || !session?.user.id) {
      setMessage("Sign in before saving your clarity plan.");
      return;
    }

    setIsSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from("profiles")
      .update({
        training_goal: answers.trainingGoal,
        distraction_window: answers.distractionWindow,
        daily_minutes: recommendation.recommendedDailyMinutes,
        focus_plan: recommendation.planName,
        recommended_difficulty: recommendation.recommendedDifficulty,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
      })
      .eq("id", session.user.id);

    if (error) {
      setMessage("We could not save your clarity plan yet. Please check your Supabase migration and try again.");
      setIsSaving(false);
      return;
    }

    router.push(destination);
  }

  function goNext() {
    setStep((currentStep) => Math.min(currentStep + 1, 3));
  }

  function goBack() {
    setStep((currentStep) => Math.max(currentStep - 1, 0));
  }

  if (!supabase) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="profile" />
        <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
          <OnboardingHero title="Personalization is almost ready." />
          <StatusMessage>{getSupabaseSetupMessage()}</StatusMessage>
        </motion.div>
      </PageShell>
    );
  }

  if (isLoading) {
    return (
      <PageShell>
        <div className="grid min-h-[60vh] place-items-center">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Loading your clarity profile...
          </div>
        </div>
      </PageShell>
    );
  }

  if (!session) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="profile" />
        <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
          <OnboardingHero title="Sign in to personalize your clarity plan." />
          <div className="mt-6">
            <Button asChild>
              <Link href="/profile">Create training identity</Link>
            </Button>
          </div>
          {message && <StatusMessage>{message}</StatusMessage>}
        </motion.div>
      </PageShell>
    );
  }

  if (!isCompleteProfile(profile)) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="profile" />
        <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
          <OnboardingHero title="Finish your training identity first." />
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            Mindoku needs your username and city before it can attach a personal plan to your
            profile.
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/profile">Complete profile setup</Link>
            </Button>
          </div>
          {message && <StatusMessage>{message}</StatusMessage>}
        </motion.div>
      </PageShell>
    );
  }

  return (
    <PageShell className="relative isolate max-w-6xl overflow-hidden pb-24 pt-8">
      <MindokuAtmosphere mode="profile" />
      <motion.section
        animate="visible"
        className="relative z-10 grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start"
        initial="hidden"
        variants={pageReveal}
      >
        <motion.div className="lg:sticky lg:top-24" variants={cardReveal}>
          <Badge>Clarity onboarding</Badge>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-normal sm:text-5xl">
            Build your daily focus ritual.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
            A few choices turn Mindoku into a sharper, calmer training loop for the way your mind
            actually drifts.
          </p>

          <div className="mt-7 overflow-hidden rounded-full border border-border/70 bg-secondary/35">
            <motion.div
              animate={{ width: `${progress}%` }}
              className="h-2 bg-primary"
              transition={{ duration: 0.28, ease: "easeOut" }}
            />
          </div>

          <div className="mt-5 grid gap-2 text-sm text-muted-foreground">
            <RitualSignal icon={Target} label="Goal" value={answers.trainingGoal} />
            <RitualSignal icon={Clock3} label="Window" value={answers.distractionWindow} />
            <RitualSignal
              icon={Brain}
              label="Plan"
              value={step === 3 ? recommendation.planName : "Generating..."}
            />
          </div>
        </motion.div>

        <motion.div variants={cardReveal}>
        <Card className="overflow-hidden border-primary/25 bg-card/90 shadow-[0_0_80px_rgb(129_140_248_/_0.10)]">
          <CardContent className="p-0">
            <div className="border-b border-border/70 bg-secondary/25 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Step {step + 1} of 4
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-normal">
                    {getStepTitle(step)}
                  </h2>
                </div>
                <div className="grid h-11 w-11 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {step === 0 && (
                <OptionGrid>
                  {trainingGoalOptions.map((goal) => (
                    <ChoiceButton
                      icon={goalIcons[goal]}
                      isSelected={answers.trainingGoal === goal}
                      key={goal}
                      label={goal}
                      onClick={() => setAnswers((current) => ({ ...current, trainingGoal: goal }))}
                    />
                  ))}
                </OptionGrid>
              )}

              {step === 1 && (
                <OptionGrid>
                  {distractionWindowOptions.map((window) => (
                    <ChoiceButton
                      icon={distractionIcons[window]}
                      isSelected={answers.distractionWindow === window}
                      key={window}
                      label={window}
                      onClick={() =>
                        setAnswers((current) => ({ ...current, distractionWindow: window }))
                      }
                    />
                  ))}
                </OptionGrid>
              )}

              {step === 2 && (
                <OptionGrid>
                  {dailyMinuteOptions.map((minutes) => (
                    <ChoiceButton
                      icon={Clock3}
                      isSelected={answers.dailyMinutes === minutes}
                      key={minutes}
                      label={`${minutes} minutes`}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          dailyMinutes: minutes as DailyMinutes,
                        }))
                      }
                    />
                  ))}
                </OptionGrid>
              )}

              {step === 3 && (
                <PlanPreview
                  answers={answers}
                  isSaving={isSaving}
                  onSave={(destination) => void saveOnboarding(destination)}
                />
              )}

              {message && <StatusMessage>{message}</StatusMessage>}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button disabled={step === 0 || isSaving} onClick={goBack} type="button" variant="outline">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                {step < 3 ? (
                  <Button onClick={goNext} type="button">
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
      </motion.section>
    </PageShell>
  );
}

function OnboardingHero({ title }: { title: string }) {
  return (
    <section>
      <Badge>Clarity onboarding</Badge>
      <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold tracking-normal sm:text-6xl">
        {title}
      </h1>
    </section>
  );
}

function OptionGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

function ChoiceButton({
  icon: Icon,
  isSelected,
  label,
  onClick,
}: {
  icon: LucideIcon;
  isSelected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "group flex min-h-20 items-center justify-between gap-4 rounded-lg border p-4 text-left transition",
        isSelected
          ? "border-primary/55 bg-primary/15 shadow-[0_0_30px_rgb(129_140_248_/_0.10)]"
          : "border-border/70 bg-secondary/30 hover:border-primary/30 hover:bg-secondary/50",
      )}
      onClick={onClick}
      type="button"
    >
      <span className="flex items-center gap-3">
        <span
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-md border",
            isSelected
              ? "border-primary/35 bg-primary/15 text-primary"
              : "border-border/70 bg-background/45 text-muted-foreground group-hover:text-primary",
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="font-medium">{label}</span>
      </span>
      <span
        className={cn(
          "grid h-6 w-6 shrink-0 place-items-center rounded-full border",
          isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border",
        )}
      >
        {isSelected && <Check className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function PlanPreview({
  answers,
  isSaving,
  onSave,
}: {
  answers: OnboardingAnswers;
  isSaving: boolean;
  onSave: (destination: "/daily" | "/play") => void;
}) {
  const recommendation = getFocusPlanRecommendation(answers);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="grid gap-4"
      initial={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      <div className="rounded-lg border border-primary/30 bg-primary/10 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
              Your clarity plan
            </div>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-normal">
              {recommendation.planName}
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              {recommendation.trainingIntention}
            </p>
          </div>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary/15 text-primary">
            <Brain className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <PlanMetric
          icon={Gauge}
          label="Difficulty"
          value={recommendation.recommendedDifficulty}
        />
        <PlanMetric
          icon={Clock3}
          label="Daily ritual"
          value={`${recommendation.recommendedDailyMinutes} min`}
        />
        <PlanMetric icon={Target} label="Intention" value={answers.trainingGoal} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button disabled={isSaving} onClick={() => onSave("/daily")} size="lg" type="button">
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Start Daily Challenge
        </Button>
        <Button
          disabled={isSaving}
          onClick={() => onSave("/play")}
          size="lg"
          type="button"
          variant="outline"
        >
          Try Focus Mode
        </Button>
      </div>
    </motion.div>
  );
}

function PlanMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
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

function RitualSignal({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-border/70 bg-card/70 px-3 py-2">
      <span className="inline-flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        {label}
      </span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

function StatusMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-md border border-border/70 bg-secondary/35 px-4 py-3 text-sm leading-6 text-muted-foreground">
      {children}
    </div>
  );
}

function getStepTitle(step: number) {
  if (step === 0) {
    return "What do you want to train?";
  }

  if (step === 1) {
    return "When do you feel mentally distracted?";
  }

  if (step === 2) {
    return "How much time can you train daily?";
  }

  return "Your plan is ready.";
}
