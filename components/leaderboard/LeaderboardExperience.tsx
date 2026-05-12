"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, Globe2, MapPin, Medal, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";
import {
  getLeaderboardViewModel,
  type LeaderboardEntry,
  type LeaderboardScope,
  type LeaderboardViewModel,
} from "@/lib/leaderboard/leaderboard";
import { getDifficultyLabel } from "@/lib/sudoku/puzzles";
import { cn } from "@/lib/utils";

const tabs: Array<{
  id: LeaderboardScope;
  label: string;
  icon: typeof Trophy;
}> = [
  {
    id: "today",
    label: "Today",
    icon: CalendarCheck,
  },
  {
    id: "global",
    label: "Global",
    icon: Globe2,
  },
  {
    id: "city",
    label: "City",
    icon: MapPin,
  },
];

export function LeaderboardExperience() {
  const [activeTab, setActiveTab] = useState<LeaderboardScope>("today");
  const [viewModel, setViewModel] = useState<LeaderboardViewModel | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeaderboard() {
      try {
        const nextViewModel = await getLeaderboardViewModel();

        if (isMounted) {
          setViewModel(nextViewModel);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Leaderboard data could not be loaded.",
          );
          setViewModel(null);
        }
      }
    }

    void loadLeaderboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const entries = useMemo(() => {
    if (!viewModel) {
      return [];
    }

    if (activeTab === "global") {
      return viewModel.global;
    }

    if (activeTab === "city") {
      return viewModel.cityEntries;
    }

    return viewModel.today;
  }, [activeTab, viewModel]);
  const currentUser = entries.find((entry) => entry.isCurrentUser);
  const selectedLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? "Today";

  return (
    <PageShell className="max-w-7xl pt-6">
      <section className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Badge>Async Competition</Badge>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            Clarity rankings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Compare Brain Sharpness, speed, accuracy, and consistency across one shared daily
            challenge.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:min-w-[360px]">
          <SummaryMetric label="Board" value={selectedLabel} />
          <SummaryMetric label="City" value={viewModel?.city ?? "Astana"} />
          <SummaryMetric label="Your rank" value={currentUser ? `#${currentUser.rank}` : "-"} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <Card className="overflow-hidden">
          <div className="border-b border-border/70 p-3">
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-border/70 bg-background/45 p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    className={cn(
                      "inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                      isActive &&
                        "bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground",
                    )}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    type="button"
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <CardContent className="p-0">
            {viewModel ? (
              <>
                {!viewModel.isAuthenticated && (
                  <LeaderboardNotice
                    actionHref="/profile"
                    actionLabel="Sign in"
                    description="Real rankings are available after you create your training identity."
                    title="Sign in to view leaderboard data."
                  />
                )}
                {viewModel.isAuthenticated && !viewModel.hasCompletedToday && activeTab !== "global" && (
                  <div className="border-b border-border/70 bg-primary/10 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="font-display text-base font-semibold">
                          Complete today&apos;s challenge to enter the rankings.
                        </div>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          Your result will appear as You on the Today and {viewModel.city} boards.
                        </p>
                      </div>
                      <Button asChild>
                        <Link href="/daily">Start Daily Challenge</Link>
                      </Button>
                    </div>
                  </div>
                )}
                {entries.length > 0 ? (
                  <LeaderboardTable entries={entries} />
                ) : (
                  <LeaderboardEmptyState
                    activeTab={activeTab}
                    city={viewModel.city}
                    isAuthenticated={viewModel.isAuthenticated}
                  />
                )}
              </>
            ) : errorMessage ? (
              <div className="p-6">
                <div className="font-display text-lg font-semibold">Leaderboard is not ready yet.</div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{errorMessage}</p>
              </div>
            ) : (
              <div className="p-6 text-sm text-muted-foreground">Loading rankings...</div>
            )}
          </CardContent>
        </Card>

        <aside className="grid gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                <Medal className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold">Ranked by clarity</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Score combines Brain Sharpness, accuracy, solve time, mistakes, hints, and
                difficulty. Higher is sharper.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Current city
              </div>
              <div className="mt-2 font-display text-3xl font-semibold">
                {viewModel?.city ?? "Astana"}
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                City ranking now uses saved Daily Challenge results from your profile city.
              </p>
            </CardContent>
          </Card>
        </aside>
      </section>
    </PageShell>
  );
}

function LeaderboardNotice({
  actionHref,
  actionLabel,
  description,
  title,
}: {
  actionHref: string;
  actionLabel: string;
  description: string;
  title: string;
}) {
  return (
    <div className="border-b border-border/70 bg-primary/10 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-display text-base font-semibold">{title}</div>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
        <Button asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      </div>
    </div>
  );
}

function LeaderboardEmptyState({
  activeTab,
  city,
  isAuthenticated,
}: {
  activeTab: LeaderboardScope;
  city: string;
  isAuthenticated: boolean;
}) {
  const copy = getEmptyStateCopy(activeTab, city, isAuthenticated);

  return (
    <div className="grid min-h-72 place-items-center p-6 text-center">
      <div className="max-w-sm">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
          <Trophy className="h-5 w-5" />
        </div>
        <div className="mt-4 font-display text-xl font-semibold">{copy.title}</div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.description}</p>
        {copy.actionHref && (
          <Button asChild className="mt-5">
            <Link href={copy.actionHref}>{copy.actionLabel}</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function getEmptyStateCopy(
  activeTab: LeaderboardScope,
  city: string,
  isAuthenticated: boolean,
) {
  if (!isAuthenticated) {
    return {
      title: "Your rankings are waiting.",
      description: "Create your training identity to view real daily results.",
      actionHref: "/profile",
      actionLabel: "Create profile",
    };
  }

  if (activeTab === "global") {
    return {
      title: "No saved results yet.",
      description: "The global board will fill as players complete Daily Challenge sessions.",
      actionHref: "/daily",
      actionLabel: "Start Daily Challenge",
    };
  }

  if (activeTab === "city") {
    return {
      title: `${city} is quiet today.`,
      description: "Complete the Daily Challenge to put your city on the board.",
      actionHref: "/daily",
      actionLabel: "Start Daily Challenge",
    };
  }

  return {
    title: "No results for today's challenge yet.",
    description: "Finish the shared puzzle and become the first visible result.",
    actionHref: "/daily",
    actionLabel: "Start Daily Challenge",
  };
}

function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left">
        <thead className="border-b border-border/70 bg-secondary/35 text-xs uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            <TableHead>Rank</TableHead>
            <TableHead>Player</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Brain Sharpness</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Accuracy</TableHead>
            <TableHead>Streak</TableHead>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "border-b border-border/50 transition-colors last:border-b-0",
                entry.isCurrentUser
                  ? "bg-primary/12 shadow-[inset_3px_0_0_hsl(var(--primary))]"
                  : "hover:bg-secondary/35",
              )}
              initial={{ opacity: 0, y: 8 }}
              key={entry.id}
              transition={{ delay: index * 0.025, duration: 0.2, ease: "easeOut" }}
            >
              <TableCell>
                <span
                  className={cn(
                    "inline-grid h-8 min-w-8 place-items-center rounded-md px-2 font-display text-sm font-semibold",
                    entry.rank <= 3 ? "bg-warning/10 text-warning" : "bg-secondary text-foreground",
                  )}
                >
                  #{entry.rank}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-md border font-display text-sm font-semibold",
                      entry.isCurrentUser
                        ? "border-primary/40 bg-primary/15 text-primary"
                        : "border-border bg-secondary text-muted-foreground",
                    )}
                  >
                    {entry.isCurrentUser ? "Y" : entry.playerName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      {entry.isCurrentUser ? "You" : entry.playerName}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {getDifficultyLabel(entry.difficulty)} training
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>{entry.city}</TableCell>
              <TableCell>
                <span className="font-display text-xl font-semibold text-primary">
                  {entry.brainScore}
                </span>
              </TableCell>
              <TableCell>{formatLeaderboardTime(entry.time)}</TableCell>
              <TableCell>{entry.accuracy}%</TableCell>
              <TableCell>{entry.streak}d</TableCell>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-card/80 p-3">
      <div className="text-[11px] font-medium text-muted-foreground">{label}</div>
      <div className="mt-1 truncate font-display text-lg font-semibold leading-none">{value}</div>
    </div>
  );
}

function TableHead({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 font-medium">{children}</th>;
}

function TableCell({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-3 text-sm text-muted-foreground">{children}</td>;
}

function formatLeaderboardTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
