"use client";

import { motion, useReducedMotion } from "framer-motion";

import { getPremiumEnvironmentById, type PremiumEnvironmentId } from "@/lib/premium/environments";
import { cn } from "@/lib/utils";

type AtmosphereMode = "calm" | "energetic" | "premium" | "profile";

const modeStyles: Record<
  AtmosphereMode,
  {
    base: string;
    veil: string;
    sweep: string;
    line: string;
    duration: number;
  }
> = {
  calm: {
    base:
      "bg-[radial-gradient(ellipse_at_50%_18%,rgb(14_165_233_/_0.12),transparent_38rem),linear-gradient(135deg,rgb(37_99_235_/_0.075),transparent_38%,rgb(20_184_166_/_0.055))]",
    veil: "bg-[linear-gradient(180deg,rgb(15_23_42_/_0.22),rgb(15_23_42_/_0.66))]",
    sweep:
      "bg-[conic-gradient(from_210deg_at_50%_42%,transparent_0deg,rgb(14_165_233_/_0.10)_52deg,rgb(20_184_166_/_0.07)_90deg,transparent_126deg,transparent_360deg)]",
    line: "from-transparent via-cyan-400/18 to-transparent",
    duration: 22,
  },
  energetic: {
    base:
      "bg-[radial-gradient(ellipse_at_50%_10%,rgb(245_158_11_/_0.12),transparent_24rem),radial-gradient(ellipse_at_50%_18%,rgb(129_140_248_/_0.18),transparent_34rem),linear-gradient(135deg,rgb(99_102_241_/_0.10),transparent_42%,rgb(245_158_11_/_0.065))]",
    veil: "bg-[linear-gradient(180deg,rgb(15_23_42_/_0.05),rgb(15_23_42_/_0.58))]",
    sweep:
      "bg-[conic-gradient(from_150deg_at_52%_38%,transparent_0deg,rgb(245_158_11_/_0.13)_38deg,rgb(129_140_248_/_0.18)_74deg,rgb(14_165_233_/_0.10)_112deg,transparent_162deg,transparent_360deg)]",
    line: "from-transparent via-warning/30 to-transparent",
    duration: 13,
  },
  premium: {
    base:
      "bg-[radial-gradient(ellipse_at_50%_16%,rgb(129_140_248_/_0.15),transparent_36rem),linear-gradient(125deg,rgb(129_140_248_/_0.08),transparent_36%,rgb(245_158_11_/_0.055))]",
    veil: "bg-[linear-gradient(180deg,rgb(15_23_42_/_0.12),rgb(15_23_42_/_0.64))]",
    sweep:
      "bg-[conic-gradient(from_185deg_at_54%_40%,transparent_0deg,rgb(129_140_248_/_0.16)_54deg,rgb(245_158_11_/_0.08)_104deg,transparent_156deg,transparent_360deg)]",
    line: "from-transparent via-warning/25 to-transparent",
    duration: 16,
  },
  profile: {
    base:
      "bg-[radial-gradient(ellipse_at_50%_15%,rgb(34_197_94_/_0.10),transparent_34rem),linear-gradient(135deg,rgb(129_140_248_/_0.09),transparent_40%,rgb(14_165_233_/_0.055))]",
    veil: "bg-[linear-gradient(180deg,rgb(15_23_42_/_0.14),rgb(15_23_42_/_0.66))]",
    sweep:
      "bg-[conic-gradient(from_220deg_at_48%_44%,transparent_0deg,rgb(34_197_94_/_0.11)_54deg,rgb(129_140_248_/_0.11)_112deg,transparent_164deg,transparent_360deg)]",
    line: "from-transparent via-accent/20 to-transparent",
    duration: 20,
  },
};

export function MindokuAtmosphere({
  className,
  environmentId = "classic",
  mode,
}: {
  className?: string;
  environmentId?: PremiumEnvironmentId;
  mode: AtmosphereMode;
}) {
  const reduceMotion = useReducedMotion();
  const style = modeStyles[mode];
  const environment = getPremiumEnvironmentById(environmentId);

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden", className)}
    >
      <div className={cn("absolute inset-0 opacity-90", style.base)} />
      {environment.atmosphereClass && (
        <div className={cn("absolute inset-0 opacity-90", environment.atmosphereClass)} />
      )}
      <div className={cn("absolute inset-0", style.veil)} />
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.22, 0.42, 0.22],
                rotate: [0, 7, 0],
                scale: [1, 1.04, 1],
              }
        }
        className={cn(
          "absolute -inset-[18%] hidden blur-3xl will-change-transform sm:block",
          style.sweep,
        )}
        transition={{
          duration: style.duration,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.12, 0.34, 0.12],
                x: ["-18%", "18%", "-18%"],
              }
        }
        className={cn(
          "absolute left-1/2 top-20 hidden h-px w-[72rem] -translate-x-1/2 bg-gradient-to-r sm:block",
          style.line,
        )}
        transition={{
          duration: style.duration + 6,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255_/_0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255_/_0.018)_1px,transparent_1px)] bg-[size:72px_72px] opacity-[0.18] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
    </div>
  );
}
