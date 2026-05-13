"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";

import { MindokuAtmosphere } from "@/components/atmosphere/MindokuAtmosphere";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageShell } from "@/components/ui/shell";

export default function ProSuccessPage() {
  return (
    <Suspense fallback={<ProSuccessLoading />}>
      <ProSuccessContent />
    </Suspense>
  );
}

function ProSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState<"loading" | "active" | "error">(
    sessionId ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    sessionId
      ? "Verifying your Stripe checkout..."
      : "Stripe success is missing a checkout session. Mindoku Pro was not activated.",
  );

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    let isMounted = true;

    async function confirmCheckout() {
      try {
        const response = await fetch("/api/stripe/confirm", {
          body: JSON.stringify({ sessionId }),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
        });
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          ok?: boolean;
        } | null;

        if (!isMounted) {
          return;
        }

        if (!response.ok || !data?.ok) {
          setStatus("error");
          setMessage(data?.error ?? "Stripe checkout could not be verified yet.");
          return;
        }

        setStatus("active");
        setMessage("Mindoku Pro is active.");
      } catch {
        if (!isMounted) {
          return;
        }

        setStatus("error");
        setMessage("Stripe checkout could not be verified yet.");
      }
    }

    void confirmCheckout();

    return () => {
      isMounted = false;
    };
  }, [sessionId]);

  return (
    <PageShell className="relative isolate max-w-4xl overflow-hidden pt-12">
      <MindokuAtmosphere mode="premium" />
      <Card className="relative z-10 overflow-hidden border-primary/25 shadow-[0_0_90px_rgb(129_140_248_/_0.14)]">
        <CardContent className="p-7 sm:p-9">
          <Badge>{status === "active" ? "Pro active" : "Checkout return"}</Badge>
          <div className="mt-6 flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
              {status === "loading" && <Loader2 className="h-5 w-5 animate-spin" />}
              {status === "active" && <CheckCircle2 className="h-5 w-5 text-success" />}
              {status === "error" && <ShieldAlert className="h-5 w-5 text-warning" />}
            </div>
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-normal sm:text-5xl">
                {status === "active" ? "Mindoku Pro is active" : "Confirming Mindoku Pro"}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {message}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/daily">Start Daily Challenge</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/profile">View Profile</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}

function ProSuccessLoading() {
  return (
    <PageShell className="grid min-h-[60vh] place-items-center">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        Loading checkout return...
      </div>
    </PageShell>
  );
}
