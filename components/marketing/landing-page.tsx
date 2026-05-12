"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  CalendarDays,
  ChevronRight,
  Gauge,
  LineChart,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Section } from "@/components/ui/shell";

const boardCells = [
  "8",
  "",
  "4",
  "",
  "7",
  "",
  "",
  "2",
  "",
  "",
  "1",
  "",
  "9",
  "",
  "",
  "5",
  "",
  "",
  "6",
  "",
  "",
  "",
  "",
  "3",
  "",
  "",
  "7",
  "",
  "",
  "9",
  "",
  "",
  "",
  "6",
  "",
  "",
  "4",
  "",
  "",
  "8",
  "",
  "1",
  "",
  "",
  "5",
  "",
  "",
  "2",
  "",
  "",
  "",
  "7",
  "",
  "",
  "3",
  "",
  "",
  "6",
  "",
  "",
  "",
  "",
  "1",
  "",
  "",
  "8",
  "",
  "",
  "4",
  "",
  "9",
  "",
  "",
  "7",
  "",
  "",
  "2",
  "",
  "6",
  "",
  "3",
];

const features = [
  {
    icon: Brain,
    title: "Brain Sharpness",
    description: "A signature score that turns speed, accuracy, and focus into a daily training signal.",
  },
  {
    icon: CalendarDays,
    title: "Daily Brain Challenge",
    description: "One shared puzzle each day, built for habit formation and fair asynchronous competition.",
  },
  {
    icon: Sparkles,
    title: "Explainable AI Coach",
    description: "Guidance that teaches reasoning patterns instead of simply revealing answers.",
  },
  {
    icon: Trophy,
    title: "City Rankings",
    description: "Global and city leaderboards make progress feel social without noisy realtime modes.",
  },
];

const stats = [
  { label: "Brain Sharpness", value: "84" },
  { label: "Current streak", value: "7d" },
  { label: "City rank", value: "#12" },
];

export function LandingPage() {
  return (
    <main className="overflow-hidden">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.86fr] lg:px-8">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
          initial={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <Badge className="mb-6" variant="default">
            Cognitive training disguised as Sudoku
          </Badge>
          <h1 className="font-display text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">
            Train your brain daily.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
            Mindoku turns Sudoku into a daily cognitive workout with AI coaching, Brain Score, and
            competitive challenges.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/daily">
                Start Daily Challenge
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/play">Try Focus Mode</Link>
            </Button>
          </div>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div className="rounded-lg border border-border/70 bg-card/70 p-4 backdrop-blur" key={stat.label}>
                <div className="font-display text-2xl font-semibold">{stat.value}</div>
                <div className="mt-1 text-xs leading-5 text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          transition={{ delay: 0.1, duration: 0.55, ease: "easeOut" }}
        >
          <div className="rounded-lg border border-border/70 bg-card/75 p-4 shadow-glow backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Today&apos;s Brain Challenge</div>
                <div className="text-xs text-muted-foreground">Difficulty: focused</div>
              </div>
              <Badge variant="success">Live</Badge>
            </div>

            <div className="grid aspect-square grid-cols-9 overflow-hidden rounded-md border border-border bg-background/70">
              {boardCells.map((value, index) => {
                const row = Math.floor(index / 9);
                const col = index % 9;
                const isFocus = row === 4 || col === 4 || (row >= 3 && row <= 5 && col >= 3 && col <= 5);

                return (
                  <div
                    className={[
                      "grid place-items-center border-border/70 text-sm font-semibold sm:text-base",
                      col !== 8 ? "border-r" : "",
                      row !== 8 ? "border-b" : "",
                      col === 2 || col === 5 ? "border-r-primary/40" : "",
                      row === 2 || row === 5 ? "border-b-primary/40" : "",
                      isFocus ? "bg-primary/10" : "bg-transparent",
                      index === 40 ? "bg-primary text-primary-foreground" : "",
                      value ? "text-foreground" : "text-muted-foreground",
                    ].join(" ")}
                    key={`${index}-${value}`}
                  >
                    {value}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-md bg-secondary p-3">
                <Gauge className="mb-2 h-4 w-4 text-primary" />
                <div className="text-sm font-semibold">84</div>
                <div className="text-xs text-muted-foreground">Sharpness</div>
              </div>
              <div className="rounded-md bg-secondary p-3">
                <Target className="mb-2 h-4 w-4 text-success" />
                <div className="text-sm font-semibold">98%</div>
                <div className="text-xs text-muted-foreground">Accuracy</div>
              </div>
              <div className="rounded-md bg-secondary p-3">
                <LineChart className="mb-2 h-4 w-4 text-warning" />
                <div className="text-sm font-semibold">#12</div>
                <div className="text-xs text-muted-foreground">Almaty</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <Section className="border-y border-border/60 bg-card/28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="secondary">Product pillars</Badge>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-normal sm:text-4xl">
              A calmer loop for getting sharper.
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <div className="mb-3 grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <Card className="bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-2xl">Mindoku is not another puzzle tab.</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                It is a premium daily ritual: solve, understand your thinking, compare your score,
                and come back sharper tomorrow.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary">
                <Link href="/pricing">Explore Pro concept</Link>
              </Button>
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-3">
            {["Focus", "Reason", "Compete"].map((item, index) => (
              <div className="rounded-lg border border-border/70 bg-card/75 p-5" key={item}>
                <div className="text-xs font-medium text-muted-foreground">0{index + 1}</div>
                <div className="mt-8 font-display text-xl font-semibold">{item}</div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {index === 0 && "A quiet interface designed for concentration and flow."}
                  {index === 1 && "Coach explanations that turn moves into reusable patterns."}
                  {index === 2 && "Daily rankings that make progress visible and fair."}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </main>
  );
}
