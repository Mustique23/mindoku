import Link from "next/link";
import { ArrowLeft, Crown } from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";

export default function ProCancelPage() {
  return (
    <PageShell className="relative isolate max-w-4xl overflow-hidden pt-12">
      <MindokuAtmosphere mode="premium" />
      <Card className="relative z-10 overflow-hidden border-border/70">
        <CardContent className="p-7 sm:p-9">
          <Badge variant="secondary">Checkout cancelled</Badge>
          <div className="mt-6 grid h-12 w-12 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
            <Crown className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            Mindoku Pro was not activated.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            No checkout was completed. You can keep training for free, or return to Pro when you
            want unlimited AI coaching and premium focus environments.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/pricing">Return to Pro</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/daily">
                <ArrowLeft className="h-4 w-4" />
                Back to Daily
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
