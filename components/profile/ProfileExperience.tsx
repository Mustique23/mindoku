"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Brain, CheckCircle2, Github, Loader2, LogOut, MapPinned, ShieldCheck, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";
import { createSupabaseBrowserClient, getSupabaseSetupMessage } from "@/lib/supabase/client";
import {
  cityOptions,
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
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<MindokuProfile | null>(null);
  const [formValues, setFormValues] = useState<ProfileFormValues>(defaultFormValues);
  const [isLoading, setIsLoading] = useState(() => Boolean(supabase));
  const [isSaving, setIsSaving] = useState(false);
  const [authAction, setAuthAction] = useState<AuthProvider | null>(null);
  const [message, setMessage] = useState<string | null>(() =>
    typeof window !== "undefined" && window.location.search.includes("error=auth_callback")
      ? "Sign-in could not be completed. Please try Google or GitHub again."
      : null,
  );

  const loadProfile = useCallback(
    async (userId: string) => {
      if (!supabase) {
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, city, rating, streak_days, is_pro, created_at")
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

      setProfile(typedProfile);
      setFormValues(
        typedProfile
          ? {
              username: typedProfile.username,
              city: savedCityIsPreset ? savedCity : "Other",
              customCity: savedCityIsPreset ? "" : savedCity,
            }
          : defaultFormValues,
      );
      setMessage(null);
    },
    [supabase],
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

    await loadProfile(session.user.id);
    setMessage("Your clarity record starts here.");
    setIsSaving(false);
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
      <PageShell>
        <IdentityHero eyebrow="Supabase setup" title="Training identity is almost ready.">
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {getSupabaseSetupMessage()} Play and Daily Challenge stay available while auth is
            offline.
          </p>
        </IdentityHero>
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
      <PageShell className="max-w-6xl pt-10">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch">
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
        </section>
      </PageShell>
    );
  }

  if (!profile) {
    return (
      <PageShell className="max-w-5xl pt-10">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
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
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell className="max-w-7xl pt-8">
      <section className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Badge>Training Profile</Badge>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            {profile.username}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Your city identity is set. The next layer is real leaderboard persistence for daily
            results.
          </p>
        </div>

        <Button onClick={() => void logout()} variant="outline">
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProfileMetric icon={MapPinned} label="City leaderboard" value={profile.city} />
          <ProfileMetric icon={ShieldCheck} label="Rating" value={profile.rating.toString()} />
          <ProfileMetric icon={Sparkles} label="Streak" value={`${profile.streak_days}d`} />
          <ProfileMetric icon={Brain} label="Brain Sharpness" value="History ready" />
        </div>

        <Card>
          <CardContent className="p-5">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-success/10 text-success">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold">Identity ready</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {profile.city} is ready for the City tab. Play and Daily Challenge remain open even
              when signed out.
            </p>
            <div className="mt-5 rounded-md border border-border/70 bg-secondary/30 p-3 text-xs leading-5 text-muted-foreground">
              Pro status: {profile.is_pro ? "Active" : "Free training plan"}
            </div>
          </CardContent>
        </Card>
      </section>

      {message && <StatusMessage>{message}</StatusMessage>}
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
