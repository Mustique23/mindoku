"use client";

import type { ComponentType, ReactNode } from "react";

type GameStatusBarItem = {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: ReactNode;
};

export function GameStatusBar({ items }: { items: GameStatusBarItem[] }) {
  return (
    <div className="grid h-11 grid-cols-4 overflow-hidden rounded-lg border border-border/70 bg-card/80 shadow-sm backdrop-blur">
      {items.map((item, index) => {
        const Icon = item.icon;

        return (
          <div
            className="flex min-w-0 items-center gap-2 border-border/60 px-2.5 text-sm last:border-r-0 sm:px-3"
            key={item.label}
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-semibold leading-none">{item.value}</div>
              <div className="mt-0.5 truncate text-[10px] font-medium text-muted-foreground">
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
