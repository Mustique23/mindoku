import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";

type ProductPageProps = {
  badge: string;
  title: string;
  description: string;
  primaryAction?: {
    href: string;
    label: string;
  };
  secondaryAction?: {
    href: string;
    label: string;
  };
  cards: Array<{
    icon: LucideIcon;
    title: string;
    description: string;
  }>;
};

export function ProductPage({
  badge,
  title,
  description,
  primaryAction,
  secondaryAction,
  cards,
}: ProductPageProps) {
  return (
    <PageShell>
      <section className="grid min-h-[calc(100vh-10rem)] content-center gap-10 py-10">
        <div className="max-w-3xl">
          <Badge>{badge}</Badge>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-normal sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{description}</p>
          {(primaryAction || secondaryAction) && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {primaryAction && (
                <Button asChild size="lg">
                  <Link href={primaryAction.href}>
                    {primaryAction.label}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
              {secondaryAction && (
                <Button asChild size="lg" variant="outline">
                  <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Card key={card.title}>
                <CardHeader>
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{card.title}</CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
