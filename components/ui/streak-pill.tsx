"use client";

import { Flame } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

export function StreakPill({
  className,
  streak,
}: {
  className?: string;
  streak: number;
}) {
  const reduceMotion = useReducedMotion();
  const label =
    streak > 1
      ? `${streak} day clarity streak`
      : streak === 1
        ? "1 day streak"
        : "Start your clarity streak";

  return (
    <motion.div
      animate={
        reduceMotion || streak <= 0
          ? undefined
          : {
              boxShadow: [
                "0 0 0 1px rgb(245 158 11 / 0.22), 0 0 0 rgb(245 158 11 / 0)",
                "0 0 0 1px rgb(245 158 11 / 0.34), 0 0 22px rgb(245 158 11 / 0.13)",
                "0 0 0 1px rgb(245 158 11 / 0.22), 0 0 0 rgb(245 158 11 / 0)",
              ],
            }
      }
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-3 text-xs font-medium text-warning",
        className,
      )}
      transition={{ duration: 3.6, ease: "easeInOut", repeat: Infinity }}
    >
      <Flame className="h-3.5 w-3.5" />
      {label}
    </motion.div>
  );
}
