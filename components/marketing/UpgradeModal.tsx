"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Brain, Check, Crown, Loader2, Sparkles, X, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type UpgradeModalProps = {
  initialView?: UpgradeView;
  isOpen: boolean;
  onClose: () => void;
  source?: "pro-page" | "coach" | "profile" | "mistake-review" | "environment";
};

type UpgradeView = "regular" | "founder";
type CheckoutOffer = "regular" | "founder";

const sourceCopy = {
  "pro-page": "Turn daily play into a personal clarity system.",
  coach: "Free explanations are enough to learn the basics. Pro is for deeper reasoning loops.",
  environment: "Premium focus environments turn each session into a calmer ritual.",
  profile: "Your training history becomes more useful when Mindoku can read the pattern behind it.",
  "mistake-review": "Single mistakes teach the move. Recurring patterns teach the mind.",
};

export function UpgradeModal({
  initialView = "regular",
  isOpen,
  onClose,
  source = "pro-page",
}: UpgradeModalProps) {
  const [viewOverride, setViewOverride] = useState<UpgradeView | null>(null);
  const [checkoutOffer, setCheckoutOffer] = useState<CheckoutOffer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const view = viewOverride ?? initialView;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleSoftClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  function handleSoftClose() {
    if (view === "regular") {
      setViewOverride("founder");
      setError(null);
      return;
    }

    handleHardClose();
  }

  function handleHardClose() {
    setViewOverride(null);
    setCheckoutOffer(null);
    setError(null);
    onClose();
  }

  async function startCheckout(offer: CheckoutOffer) {
    setCheckoutOffer(offer);
    setError(null);

    try {
      const response = await fetch("/api/stripe/checkout", {
        body: JSON.stringify({ offer }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        url?: string | null;
      } | null;

      if (!response.ok || !data?.url) {
        setError(data?.error ?? "Stripe checkout is not configured yet.");
        setCheckoutOffer(null);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Stripe checkout is not configured yet.");
      setCheckoutOffer(null);
    }
  }

  const isFounderView = view === "founder";
  const activeOffer: CheckoutOffer = isFounderView ? "founder" : "regular";

  return createPortal(
    <motion.div
      animate={{ opacity: 1 }}
      aria-label="Upgrade to Mindoku Pro"
      aria-modal="true"
      className="fixed inset-0 z-[1000] flex items-start justify-center overflow-hidden bg-background/86 px-3 py-4 backdrop-blur-xl sm:px-4 sm:py-6"
      initial={{ opacity: 0 }}
      role="dialog"
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn(
          "relative z-[1001] max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-lg border bg-card shadow-[0_0_90px_rgb(129_140_248_/_0.18)] sm:max-h-[calc(100dvh-3rem)]",
          isFounderView ? "border-warning/35" : "border-primary/25",
        )}
        initial={{ opacity: 0, scale: 0.975, y: 16 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          aria-label="Close upgrade modal"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-md border border-border/70 bg-background/55 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          onClick={handleSoftClose}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className={cn(
            "border-b border-border/70 p-6 sm:p-8",
            isFounderView
              ? "bg-[radial-gradient(circle_at_top_right,rgb(245_158_11_/_0.18),transparent_19rem),linear-gradient(135deg,rgb(245_158_11_/_0.08),rgb(15_23_42_/_0))]"
              : "bg-secondary/25",
          )}
        >
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
              isFounderView
                ? "border-warning/35 bg-warning/10 text-warning"
                : "border-primary/25 bg-primary/10 text-primary",
            )}
          >
            <Crown className="h-3.5 w-3.5" />
            {isFounderView ? "Limited founder offer" : "Mindoku Pro"}
          </div>
          <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            {isFounderView
              ? "Wait — keep your clarity streak growing."
              : "Unlock deeper focus training."}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            {isFounderView
              ? "Get Mindoku Pro for $2/month instead of $5."
              : `Get unlimited AI coaching, weekly clarity reports, mistake intelligence, and premium focus environments. ${sourceCopy[source]}`}
          </p>
        </div>

        <div className="grid gap-5 p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <UpgradeProof icon={Brain} label="AI Coach" value="Unlimited reasoning" tone={view} />
            <UpgradeProof icon={Sparkles} label="Brain Report" value="Weekly clarity readout" tone={view} />
            <UpgradeProof icon={Zap} label="Focus Plans" value="Personal training tracks" tone={view} />
          </div>

          <div
            className={cn(
              "rounded-lg border p-4",
              isFounderView
                ? "border-warning/30 bg-warning/10"
                : "border-border/70 bg-background/45",
            )}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {isFounderView ? (
                  <div className="flex items-end gap-3">
                    <span className="font-display text-2xl font-semibold text-muted-foreground line-through">
                      $5
                    </span>
                    <span className="font-display text-4xl font-semibold text-warning">$2/month</span>
                  </div>
                ) : (
                  <div className="font-display text-3xl font-semibold">$5/month</div>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {isFounderView
                    ? "Founder pricing uses a separate Stripe price when configured."
                    : "Monthly Pro membership for deeper cognitive training."}
                </p>
                {error && (
                  <p className="mt-3 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-sm leading-5 text-warning">
                    {error}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2 sm:min-w-44">
                <Button
                  disabled={checkoutOffer !== null}
                  onClick={() => void startCheckout(activeOffer)}
                  type="button"
                >
                  {checkoutOffer === activeOffer ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Crown className="h-4 w-4" />
                  )}
                  {isFounderView ? "Claim $2 Pro" : "Upgrade to Pro"}
                </Button>
                <Button
                  disabled={checkoutOffer !== null}
                  onClick={isFounderView ? handleHardClose : handleSoftClose}
                  type="button"
                  variant="outline"
                >
                  {isFounderView ? "No thanks" : "Maybe later"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

function UpgradeProof({
  icon: Icon,
  label,
  tone,
  value,
}: {
  icon: typeof Brain;
  label: string;
  tone: UpgradeView;
  value: string;
}) {
  const isFounderView = tone === "founder";

  return (
    <div className="rounded-lg border border-border/70 bg-secondary/35 p-4">
      <div
        className={cn(
          "mb-3 grid h-9 w-9 place-items-center rounded-md border",
          isFounderView
            ? "border-warning/25 bg-warning/10 text-warning"
            : "border-primary/25 bg-primary/10 text-primary",
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-medium">{value}</div>
      <div className={cn("mt-3 flex items-center gap-2 text-xs", isFounderView ? "text-warning" : "text-success")}>
        <Check className="h-3.5 w-3.5" />
        Included in Pro
      </div>
    </div>
  );
}
