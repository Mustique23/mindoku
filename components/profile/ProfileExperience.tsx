"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import {
  Activity,
  Brain,
  CalendarCheck,
  Compass,
  Clock3,
  Flame,
  Gauge,
  Github,
  Crown,
  Loader2,
  LogOut,
  MapPinned,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { formatTime } from "@/components/game/GameTimer";
import { UpgradeModal } from "@/components/marketing/UpgradeModal";
import { PremiumEnvironmentSelector } from "@/components/premium/PremiumEnvironmentSelector";
import { CognitiveIdentityReport } from "@/components/profile/CognitiveIdentityReport";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";
import {
  getGameSessionsForUser,
  type GameSessionRow,
} from "@/lib/supabase/gameSessions";
import { cardReveal, pageReveal } from "@/lib/motion/presets";
import { createSupabaseBrowserClient, getSupabaseSetupMessage } from "@/lib/supabase/client";
import {
  cityOptions,
  isCompleteProfile,
  isCityOption,
  type MindokuProfile,
  type ProfileFormValues,
} from "@/lib/supabase/profile";
import { cn } from "@/lib/utils";

type AuthProvider = "google" | "github";

const defaultFormValues: ProfileFormValues = {
  username: "",
  city: "Astana",
  customCity: "",
};

export function ProfileExperience() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<MindokuProfile | null>(null);
  const [gameSessions, setGameSessions] = useState<GameSessionRow[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [formValues, setFormValues] = useState<ProfileFormValues>(defaultFormValues);
  const [isLoading, setIsLoading] = useState(() => Boolean(supabase));
  const [isSaving, setIsSaving] = useState(false);
  const [authAction, setAuthAction] = useState<AuthProvider | null>(null);
  const [historyMessage, setHistoryMessage] = useState<string | null>(null);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(() =>
    typeof window !== "undefined" && window.location.search.includes("error=auth_callback")
      ? "Sign-in could not be completed. Please try Google or GitHub again."
      : null,
  );

  const loadTrainingHistory = useCallback(
    async (userId: string) => {
      if (!supabase) {
        return;
      }

      setIsHistoryLoading(true);
      const { sessions, error } = await getGameSessionsForUser(supabase, userId);
      setGameSessions(sessions);
      setIsHistoryLoading(false);
      setHistoryMessage(error);
    },
    [supabase],
  );

  const loadProfile = useCallback(
    async (userId: string) => {
      if (!supabase) {
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, username, city, rating, streak_days, is_pro, training_goal, distraction_window, daily_minutes, focus_plan, recommended_difficulty, onboarding_completed, onboarding_completed_at, created_at, updated_at",
        )
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
        setProfile(null);
        return;
      }

      const typedProfile = data as MindokuProfile | null;
      const savedCity = typedProfile?.city ?? "";
      const savedCityIsPreset = isCityOption(savedCity) && savedCity !== "Other";
      const hasPostAuth = new URLSearchParams(window.location.search).get("post_auth") === "1";
      const hasCompleteIdentity = isCompleteProfile(typedProfile);

      setProfile(typedProfile);
      if (
        hasCompleteIdentity &&
        !typedProfile?.onboarding_completed &&
        hasPostAuth
      ) {
        router.replace("/onboarding");
        return;
      }

      if (
        hasPostAuth &&
        (typedProfile?.onboarding_completed || !hasCompleteIdentity)
      ) {
        window.history.replaceState(null, "", window.location.pathname);
      }

      if (typedProfile) {
        void loadTrainingHistory(userId);
      } else {
        setGameSessions([]);
        setHistoryMessage(null);
      }
      setFormValues(
        typedProfile
          ? {
              username: typedProfile.username ?? "",
              city: savedCityIsPreset ? savedCity : "Other",
              customCity: savedCityIsPreset ? "" : savedCity,
            }
          : defaultFormValues,
      );
      setMessage((currentMessage) =>
        currentMessage === "Your clarity record starts here." ? currentMessage : null,
      );
    },
    [loadTrainingHistory, router, supabase],
  );

  useEffect(() => {
    if (!supabase) {
      return;
    }

    if (window.location.search.includes("error=auth_callback")) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    const client = supabase;
    let isMounted = true;

    async function loadSession() {
      const { data, error } = await client.auth.getSession();

      if (!isMounted) {
        return;
      }

      if (error) {
        setMessage(error.message);
      }

      setSession(data.session);

      if (data.session?.user.id) {
        await loadProfile(data.session.user.id);
      }

      if (isMounted) {
        setIsLoading(false);
      }
    }

    void loadSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setProfile(null);
      setGameSessions([]);
      setHistoryMessage(null);

      if (nextSession?.user.id) {
        void loadProfile(nextSession.user.id);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile, supabase]);

  async function signIn(provider: AuthProvider) {
    if (!supabase) {
      setMessage(getSupabaseSetupMessage());
      return;
    }

    setAuthAction(provider);
    setMessage(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage(error.message);
      setAuthAction(null);
    }
  }

  async function saveProfile() {
    if (!supabase || !session?.user.id) {
      setMessage("Sign in before creating your training identity.");
      return;
    }

    const username = formValues.username.trim();
    const city = formValues.city === "Other" ? formValues.customCity.trim() : formValues.city;

    if (username.length < 3) {
      setMessage("Choose a username with at least 3 characters.");
      return;
    }

    if (!city) {
      setMessage("Enter the city you want to represent.");
      return;
    }

    setIsSaving(true);
    setMessage(null);

    const { error } = await supabase.from("profiles").upsert({
      id: session.user.id,
      username,
      city,
    });

    if (error) {
      setMessage(error.message);
      setIsSaving(false);
      return;
    }

    setIsSaving(false);
    router.push("/onboarding");
  }

  async function logout() {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setFormValues(defaultFormValues);
  }

  if (!supabase) {
    return (
      <PageShell className="relative isolate overflow-hidden">
        <MindokuAtmosphere mode="profile" />
        <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
          <IdentityHero eyebrow="Supabase setup" title="Training identity is almost ready.">
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {getSupabaseSetupMessage()} Play and Daily Challenge stay available while auth is
              offline.
            </p>
          </IdentityHero>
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
            Loading your training identity...
          </div>
        </div>
      </PageShell>
    );
  }

  if (!session) {
    return (
      <PageShell className="relative isolate max-w-6xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="profile" />
        <motion.section
          animate="visible"
          className="relative z-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch"
          initial="hidden"
          variants={pageReveal}
        >
          <motion.div variants={cardReveal}>
          <IdentityHero eyebrow="Training identity" title="Create your training identity.">
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Choose your city leaderboard, keep your streak visible, and let every Daily Challenge
              become part of your clarity record.
            </p>
            <div className="mt-8 grid gap-3 sm:max-w-md sm:grid-cols-2">
              <ProviderButton
                icon={<GoogleMark />}
                isLoading={authAction === "google"}
                label="Continue with Google"
                onClick={() => void signIn("google")}
              />
              <ProviderButton
                icon={<Github className="h-4 w-4" />}
                isLoading={authAction === "github"}
                label="Continue with GitHub"
                onClick={() => void signIn("github")}
              />
            </div>
            {message && <StatusMessage>{message}</StatusMessage>}
          </IdentityHero>
          </motion.div>

          <motion.div variants={cardReveal}>
          <Card className="overflow-hidden">
            <CardContent className="grid h-full content-between gap-8 p-6">
              <div>
                <div className="grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
                  <MapPinned className="h-5 w-5" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-semibold tracking-normal">
                  Choose your city leaderboard.
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Your city becomes the local field where today&apos;s training has a rank, a pace,
                  and a little pressure.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {cityOptions.map((city) => (
                  <div
                    className="rounded-md border border-border/70 bg-secondary/35 px-3 py-2 text-sm text-muted-foreground"
                    key={city}
                  >
                    {city}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </motion.section>
      </PageShell>
    );
  }

  if (!isCompleteProfile(profile)) {
    return (
      <PageShell className="relative isolate max-w-5xl overflow-hidden pt-10">
        <MindokuAtmosphere mode="profile" />
        <motion.section
          animate="visible"
          className="relative z-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
          initial="hidden"
          variants={pageReveal}
        >
          <IdentityHero eyebrow="Profile setup" title="Your clarity record starts here.">
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Create the identity that will follow your Brain Sharpness, streak, and city ranking.
            </p>
          </IdentityHero>

          <ProfileSetupForm
            formValues={formValues}
            isSaving={isSaving}
            message={message}
            onChange={setFormValues}
            onSave={() => void saveProfile()}
          />
        </motion.section>
      </PageShell>
    );
  }

  const activeProfile = profile as MindokuProfile;
  const trainingStats = getTrainingStats(gameSessions, activeProfile.streak_days);

  return (
    <PageShell className="relative isolate max-w-7xl overflow-hidden pt-8">
      <MindokuAtmosphere mode="profile" />
      <motion.div animate="visible" className="relative z-10" initial="hidden" variants={pageReveal}>
      <motion.section className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between" variants={cardReveal}>
        <div>
          <Badge>Training Profile</Badge>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            {activeProfile.username}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Training history, clarity record, and your focus pattern in one quiet place.
          </p>
        </div>

        <Button onClick={() => void logout()} variant="outline">
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </motion.section>

      <motion.div className="mb-4 grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]" variants={cardReveal}>
        <PlanStatusPanel
          isPro={activeProfile.is_pro}
          onUpgrade={() => setIsUpgradeOpen(true)}
        />
        <PremiumEnvironmentSelector
          isPro={activeProfile.is_pro}
          onUpgrade={() => setIsUpgradeOpen(true)}
        />
      </motion.div>

      <motion.div variants={cardReveal}>
        <PersonalizationPanel profile={activeProfile} />
      </motion.div>
      <motion.div className="mb-4" variants={cardReveal}>
        <CognitiveIdentityReport
          onUpgrade={() => setIsUpgradeOpen(true)}
          profile={activeProfile}
          sessions={gameSessions}
        />
      </motion.div>

      {isHistoryLoading ? (
        <div className="grid min-h-[34vh] place-items-center rounded-lg border border-border/70 bg-card/70">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Loading your training history...
          </div>
        </div>
      ) : gameSessions.length === 0 ? (
        <TrainingEmptyState city={activeProfile.city} isPro={activeProfile.is_pro} />
      ) : (
        <motion.section className="grid gap-4" variants={cardReveal}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ProfileMetric icon={CalendarCheck} label="Games completed" value={trainingStats.gamesCompleted.toString()} />
            <ProfileMetric icon={Gauge} label="Best Brain Sharpness" value={trainingStats.bestBrainSharpness.toString()} />
            <ProfileMetric icon={Brain} label="Average Brain Sharpness" value={trainingStats.averageBrainSharpness.toString()} />
            <ProfileMetric icon={Target} label="Average accuracy" value={`${trainingStats.averageAccuracy}%`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <Card>
              <CardContent className="p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-normal">
                      Brain Sharpness trend
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Your last sessions show the shape of your daily training, not just the final
                      score.
                    </p>
                  </div>
                  <Badge variant="secondary">Clarity record</Badge>
                </div>

                <div className="mt-6 grid h-48 grid-cols-6 items-end gap-2 sm:gap-3">
                  {trainingStats.trend.map((session) => (
                    <div className="grid h-full items-end gap-2" key={session.id}>
                      <div
                        className="min-h-6 rounded-md border border-primary/25 bg-primary/35"
                        style={{ height: `${Math.max(12, session.brain_sharpness)}%` }}
                        title={`Brain Sharpness ${session.brain_sharpness}`}
                      />
                      <div className="text-center text-[11px] text-muted-foreground">
                        {session.brain_sharpness}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                  <Activity className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold">Your focus pattern</h2>
                <div className="mt-5 grid gap-3">
                  <FocusPatternRow icon={Clock3} label="Average solve time" value={formatTime(trainingStats.averageSolveTime)} />
                  <FocusPatternRow icon={TriangleAlert} label="Total mistakes" value={trainingStats.totalMistakes.toString()} />
                  <FocusPatternRow
                    icon={Flame}
                    label="Current streak"
                    tone="warm"
                    value={
                      trainingStats.currentStreak > 0
                        ? `${trainingStats.currentStreak}d`
                        : "Start"
                    }
                  />
                  <FocusPatternRow icon={Sparkles} label="Most played difficulty" value={trainingStats.mostPlayedDifficulty} />
                  <FocusPatternRow icon={MapPinned} label="Current city" value={activeProfile.city} />
                  <FocusPatternRow
                    icon={ShieldCheck}
                    label="Plan"
                    value={activeProfile.focus_plan ?? (activeProfile.is_pro ? "Pro clarity" : "Free training")}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-normal">
                    Recent training sessions
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    The quiet log behind your sharper decisions.
                  </p>
                </div>
                <Badge variant="secondary">{activeProfile.city}</Badge>
              </div>

              <div className="mt-5 grid gap-2">
                {gameSessions.slice(0, 8).map((session) => (
                  <TrainingSessionRow key={session.id} session={session} />
                ))}
              </div>
            </CardContent>
          </Card>

        </motion.section>
      )}

      {historyMessage && <StatusMessage>{historyMessage}</StatusMessage>}
      {message && <StatusMessage>{message}</StatusMessage>}
      </motion.div>
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        source="profile"
      />
    </PageShell>
  );
}

function IdentityHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-6">
      <Badge>{eyebrow}</Badge>
      <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold tracking-normal sm:text-6xl">
        {title}
      </h1>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function PersonalizationPanel({ profile }: { profile: MindokuProfile }) {
  const hasPlan = Boolean(profile.onboarding_completed && profile.focus_plan);

  if (!hasPlan) {
    return (
      <Card className="mb-4 overflow-hidden border-primary/25">
        <CardContent className="grid gap-5 p-5 sm:grid-cols-[1fr_240px] sm:items-center">
          <div>
            <Badge variant="secondary">Personalization</Badge>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-normal">
              Personalize your clarity plan.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Tell Mindoku what you want to train and when your attention drifts. Your Daily
              Challenge will feel more like a ritual built for you.
            </p>
          </div>
          <Button asChild>
            <Link href="/onboarding">
              <Compass className="h-4 w-4" />
              Personalize plan
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-4 overflow-hidden border-primary/25">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Badge>Current focus plan</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-normal">
              {profile.focus_plan}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Your daily clarity ritual is tuned around the goal you chose during onboarding.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/onboarding?retake=1">
              <RefreshCw className="h-4 w-4" />
              Retake onboarding
            </Link>
          </Button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <PersonalizationMetric
            icon={Target}
            label="Training goal"
            value={profile.training_goal ?? "Focus"}
          />
          <PersonalizationMetric
            icon={Clock3}
            label="Recommended daily ritual"
            value={`${profile.daily_minutes ?? 10} min`}
          />
          <PersonalizationMetric
            icon={Gauge}
            label="Recommended difficulty"
            value={profile.recommended_difficulty ?? "Medium"}
          />
          <PersonalizationMetric
            icon={Sparkles}
            label="Distraction window"
            value={profile.distraction_window ?? "After scrolling"}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function PlanStatusPanel({
  isPro,
  onUpgrade,
}: {
  isPro: boolean;
  onUpgrade: () => void;
}) {
  return (
    <Card className={cn("overflow-hidden", isPro && "border-success/30 bg-success/10")}>
      <CardContent className="grid h-full content-between gap-6 p-5">
        <div>
          <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
            <Crown className="h-5 w-5" />
          </div>
          <Badge className="mt-4" variant={isPro ? "success" : "secondary"}>
            Plan: {isPro ? "Pro" : "Free"}
          </Badge>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-normal">
            {isPro ? "Your Pro layer is active." : "Unlock the deeper training layer."}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {isPro
              ? "Unlimited AI Coach, deeper reports, and premium focus environments are available."
              : "Pro adds unlimited AI Coach, weekly clarity reports, mistake intelligence, and premium focus environments."}
          </p>
        </div>
        {isPro ? (
          <Button disabled type="button" variant="outline">
            Manage billing soon
          </Button>
        ) : (
          <Button onClick={onUpgrade} type="button">
            <Crown className="h-4 w-4" />
            Upgrade to Pro
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function PersonalizationMetric({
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
      <div className="mt-1 font-display text-lg font-semibold">{value}</div>
    </div>
  );
}

function ProviderButton({
  icon,
  isLoading,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  isLoading: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button className="w-full justify-start" disabled={isLoading} onClick={onClick} size="lg" variant="outline">
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {label}
    </Button>
  );
}

function ProfileSetupForm({
  formValues,
  isSaving,
  message,
  onChange,
  onSave,
}: {
  formValues: ProfileFormValues;
  isSaving: boolean;
  message: string | null;
  onChange: (values: ProfileFormValues) => void;
  onSave: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="font-display text-2xl font-semibold">Choose your city leaderboard.</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This is the identity that will appear beside your Daily Challenge results.
        </p>

        <div className="mt-6 grid gap-4">
          <label className="grid gap-2">
            <span className="text-sm font-medium">Username</span>
            <input
              className="h-11 rounded-md border border-input bg-background/55 px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/45"
              onChange={(event) => onChange({ ...formValues, username: event.target.value })}
              placeholder="sharp_mind"
              type="text"
              value={formValues.username}
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium">City</span>
            <select
              className="h-11 rounded-md border border-input bg-background/55 px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/45"
              onChange={(event) => {
                const nextCity = event.target.value;
                if (isCityOption(nextCity)) {
                  onChange({
                    ...formValues,
                    city: nextCity,
                    customCity: nextCity === "Other" ? formValues.customCity : "",
                  });
                }
              }}
              value={formValues.city}
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          {formValues.city === "Other" && (
            <label className="grid gap-2">
              <span className="text-sm font-medium">Custom city</span>
              <input
                className="h-11 rounded-md border border-input bg-background/55 px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/45"
                onChange={(event) => onChange({ ...formValues, customCity: event.target.value })}
                placeholder="Enter your city"
                type="text"
                value={formValues.customCity}
              />
            </label>
          )}
        </div>

        <Button className="mt-6 w-full" disabled={isSaving} onClick={onSave} size="lg">
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save profile
        </Button>

        {message && <StatusMessage>{message}</StatusMessage>}
      </CardContent>
    </Card>
  );
}

function ProfileMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </div>
          <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 font-display text-2xl font-semibold tracking-normal">{value}</div>
      </CardContent>
    </Card>
  );
}

function FocusPatternRow({
  icon: Icon,
  label,
  tone = "default",
  value,
}: {
  icon: typeof Brain;
  label: string;
  tone?: "default" | "warm";
  value: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-md border px-3 py-2",
        tone === "warm"
          ? "border-warning/25 bg-warning/10 shadow-[inset_0_0_20px_rgb(245_158_11_/_0.04)]"
          : "border-border/70 bg-background/45",
      )}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className={cn("h-4 w-4", tone === "warm" ? "text-warning" : "text-primary")} />
        {label}
      </div>
      <div className={cn("text-sm font-medium", tone === "warm" && "text-warning")}>{value}</div>
    </div>
  );
}

function TrainingSessionRow({ session }: { session: GameSessionRow }) {
  const completedDate = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(session.completed_at));

  return (
    <div className="grid gap-3 rounded-lg border border-border/70 bg-background/45 p-3 sm:grid-cols-[1fr_110px_90px_90px] sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={session.mode === "daily" ? "success" : "secondary"}>
            {session.mode === "daily" ? "Daily Challenge" : "Focus Mode"}
          </Badge>
          <span className="text-xs text-muted-foreground">{completedDate}</span>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          {session.difficulty} training · {session.mistakes} mistake
          {session.mistakes === 1 ? "" : "s"} · {session.hints_used} hint
          {session.hints_used === 1 ? "" : "s"}
        </div>
      </div>
      <SessionPill label="Brain" value={session.brain_sharpness.toString()} />
      <SessionPill label="Accuracy" value={`${session.accuracy}%`} />
      <SessionPill label="Time" value={formatTime(session.solve_time_seconds)} />
    </div>
  );
}

function SessionPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-secondary/45 px-3 py-2">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-display text-lg font-semibold">{value}</div>
    </div>
  );
}

function TrainingEmptyState({ city, isPro }: { city: string; isPro: boolean }) {
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-stretch">
      <Card>
        <CardContent className="p-7">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
            <Brain className="h-5 w-5" />
          </div>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-normal">
            No training sessions yet.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Complete your first Daily Challenge to start your clarity record, Brain Sharpness
            trend, and mistake review history.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button asChild>
              <a href="/daily">
                <CalendarCheck className="h-4 w-4" />
                Start Daily Challenge
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="/play">Try Focus Mode</a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-success/10 text-success">
            <MapPinned className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold">City ready</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {city} is ready for your City Leaderboard once your first session is saved.
          </p>
          <div className="mt-5 rounded-md border border-border/70 bg-secondary/30 p-3 text-xs leading-5 text-muted-foreground">
            Plan: {isPro ? "Pro" : "Free"}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

type TrainingStats = {
  gamesCompleted: number;
  bestBrainSharpness: number;
  averageBrainSharpness: number;
  averageAccuracy: number;
  averageSolveTime: number;
  totalMistakes: number;
  currentStreak: number;
  mostPlayedDifficulty: string;
  trend: GameSessionRow[];
};

function getTrainingStats(sessions: GameSessionRow[], fallbackStreak: number): TrainingStats {
  const gamesCompleted = sessions.length;
  const bestBrainSharpness = Math.max(...sessions.map((session) => session.brain_sharpness), 0);
  const averageBrainSharpness = average(sessions.map((session) => session.brain_sharpness));
  const averageAccuracy = average(sessions.map((session) => session.accuracy));
  const averageSolveTime = average(sessions.map((session) => session.solve_time_seconds));
  const totalMistakes = sessions.reduce((total, session) => total + session.mistakes, 0);
  const mostPlayedDifficulty = getMostPlayedDifficulty(sessions);
  const trend = [...sessions].reverse().slice(-6);

  return {
    gamesCompleted,
    bestBrainSharpness,
    averageBrainSharpness,
    averageAccuracy,
    averageSolveTime,
    totalMistakes,
    currentStreak: Math.max(fallbackStreak, getCurrentStreak(sessions)),
    mostPlayedDifficulty,
    trend,
  };
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function getMostPlayedDifficulty(sessions: GameSessionRow[]) {
  if (sessions.length === 0) {
    return "Not measured";
  }

  const counts = sessions.reduce<Record<string, number>>((acc, session) => {
    acc[session.difficulty] = (acc[session.difficulty] ?? 0) + 1;
    return acc;
  }, {});
  const [difficulty] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  return `${difficulty.charAt(0).toUpperCase()}${difficulty.slice(1)}`;
}

function getCurrentStreak(sessions: GameSessionRow[]) {
  const sessionDates = new Set(
    sessions.map((session) => (session.challenge_date ?? session.completed_at.slice(0, 10))),
  );
  let cursor = new Date();
  let streak = 0;

  while (sessionDates.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  if (streak === 0) {
    cursor = new Date();
    cursor.setDate(cursor.getDate() - 1);

    while (sessionDates.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  return streak;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function StatusMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-md border border-border/70 bg-secondary/35 px-4 py-3 text-sm leading-6 text-muted-foreground">
      {children}
    </div>
  );
}

function GoogleMark() {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-4 w-4 place-items-center rounded-sm text-[11px] font-semibold",
        "bg-primary/10 text-primary",
      )}
    >
      G
    </span>
  );
}
