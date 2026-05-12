"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { navItems } from "./nav-items";

export function MobileNav() {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) => item.href !== "/pricing");

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-3 z-50 rounded-lg border border-border/70 bg-card/90 p-1 shadow-glow backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] font-medium text-muted-foreground transition",
                isActive && "bg-primary/15 text-primary",
              )}
              href={item.href}
              key={item.href}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
