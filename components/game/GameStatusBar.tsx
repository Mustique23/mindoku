"use client";

import type { ComponentType, ReactNode } from "react";

type GameStatusBarItem = {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: ReactNode;
};

export function GameStatusBar({ items }: { items: GameStatusBarItem[] }) {
  return (
    <div className="grid h-12 grid-cols-4 overflow-hidden rounded-lg border border-border/70 bg-card/80 shadow-sm backdrop-blur sm:h-[52px]">
      {items.map((item, index) => {
        const Icon = item.icon;

        return (
          <div
            className="flex min-w-0 items-center gap-2.5 border-border/60 px-2.5 last:border-r-0 sm:px-3.5"
            key={item.label}
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-primary/80" />
            <div className="min-w-0">
              <div className="truncate font-display text-base font-semibold leading-none sm:text-lg">
                {item.value}
              </div>
              <div className="mt-1 truncate text-[10px] font-medium leading-none text-muted-foreground sm:text-[11px]">
                {item.label}
              </div>
            </div>
            {index < items.length - 1 && <div className="ml-auto h-6 w-px bg-border/70" />}
          </div>
        );
      })}
    </div>
  );
}
