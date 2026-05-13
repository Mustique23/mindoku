import type { HybridCoachContext } from "@/lib/ai/coachContext";

export const FREE_AI_COACH_DAILY_LIMIT = 3;

const usageStoragePrefix = "mindoku-ai-coach-usage";

export type AiCoachUsageStatus = {
  isPro: boolean;
  limit: number;
  used: number;
  remaining: number;
  limitReached: boolean;
  label: string;
};

export type AiCoachRequestResult =
  | {
      status: "success";
      message: string;
      usage: AiCoachUsageStatus;
    }
  | {
      status: "limited";
      usage: AiCoachUsageStatus;
    }
  | {
      status: "fallback";
      error: string;
      usage: AiCoachUsageStatus;
    };

export function getAiCoachUsageStatus(isPro: boolean): AiCoachUsageStatus {
  if (isPro) {
    return {
      isPro,
      limit: Number.POSITIVE_INFINITY,
      used: 0,
      remaining: Number.POSITIVE_INFINITY,
      limitReached: false,
      label: "Mindoku Pro unlocks unlimited AI coaching",
    };
  }

  const used = getStoredUsageCount();
  const remaining = Math.max(0, FREE_AI_COACH_DAILY_LIMIT - used);

  return {
    isPro,
    limit: FREE_AI_COACH_DAILY_LIMIT,
    used,
    remaining,
    limitReached: remaining <= 0,
    label:
      used === 0
        ? "3 free AI coaching sessions today"
        : `${remaining} of 3 free AI coaching sessions left today`,
  };
}

export async function requestAiCoachWithUsage({
  context,
  isPro,
}: {
  context: HybridCoachContext;
  isPro: boolean;
}): Promise<AiCoachRequestResult> {
  const currentUsage = getAiCoachUsageStatus(isPro);

  if (currentUsage.limitReached) {
    return {
      status: "limited",
      usage: currentUsage,
    };
  }

  try {
    const response = await fetch("/api/coach", {
      body: JSON.stringify({ context }),
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
    });
    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
      error?: string;
    } | null;

    if (!response.ok || !data?.ok || !data.message) {
      return {
        status: "fallback",
        error: data?.error ?? "AI Coach could not connect. Showing the deterministic coach view.",
        usage: currentUsage,
      };
    }

    recordUsage(isPro);

    return {
      status: "success",
      message: data.message,
      usage: getAiCoachUsageStatus(isPro),
    };
  } catch {
    return {
      status: "fallback",
      error: "AI Coach could not connect. Showing the deterministic coach view.",
      usage: currentUsage,
    };
  }
}

function recordUsage(isPro: boolean) {
  if (isPro || typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(), String(getStoredUsageCount() + 1));
}

function getStoredUsageCount() {
  if (typeof window === "undefined") {
    return 0;
  }

  const rawValue = window.localStorage.getItem(getStorageKey());
  const parsedValue = rawValue ? Number.parseInt(rawValue, 10) : 0;

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function getStorageKey() {
  return `${usageStoragePrefix}:${getLocalDateKey()}`;
}

function getLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}
