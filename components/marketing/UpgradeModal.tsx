"use client";

import Link from "next/link";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Brain, Check, Crown, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";

type UpgradeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  source?: "pro-page" | "coach" | "profile" | "mistake-review";
};

const sourceCopy = {
  "pro-page": "Turn daily play into a personal clarity system.",
  coach: "Free explanations are enough to learn the basics. Pro is for deeper reasoning loops.",
  profile: "Your training history becomes more useful when Mindoku can read the pattern behind it.",
  "mistake-review": "Single mistakes teach the move. Recurring patterns teach the mind.",
};

export function UpgradeModal({ isOpen, onClose, source = "pro-page" }: UpgradeModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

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
        className="relative z-[1001] max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-lg border border-primary/25 bg-card shadow-[0_0_90px_rgb(129_140_248_/_0.18)] sm:max-h-[calc(100dvh-3rem)]"
        initial={{ opacity: 0, scale: 0.975, y: 16 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          aria-label="Close upgrade modal"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-md border border-border/70 bg-background/55 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          onClick={onClose}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="border-b border-border/70 bg-secondary/25 p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Crown className="h-3.5 w-3.5" />
            Mindoku Pro
          </div>
          <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold tracking-normal sm:text-5xl">
            Unlock deeper focus training.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Get unlimited AI coaching, mistake intelligence, full history, and weekly clarity
            reports. {sourceCopy[source]}
          </p>
        </div>

        <div className="grid gap-5 p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <UpgradeProof icon={Brain} label="AI Coach" value="Unlimited reasoning" />
            <UpgradeProof icon={Sparkles} label="Brain Report" value="Weekly clarity readout" />
            <UpgradeProof icon={Crown} label="Focus Plans" value="Personal training tracks" />
          </div>

          <div className="rounded-lg border border-border/70 bg-background/45 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-display text-xl font-semibold">$8/month</div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Stripe checkout ready. Payment is not active in this demo.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild>
                  <Link href="/pricing?checkout=demo">
                    <Crown className="h-4 w-4" />
                    Upgrade to Pro
                  </Link>
                </Button>
                <Button onClick={onClose} type="button" variant="outline">
                  Maybe later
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
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-secondary/35 p-4">
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-medium">{value}</div>
      <div className="mt-3 flex items-center gap-2 text-xs text-success">
        <Check className="h-3.5 w-3.5" />
        Included in Pro
      </div>
    </div>
  );
}
