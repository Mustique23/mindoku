"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AuthStatus } from "@/components/layout/auth-status";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { navItems } from "./nav-items";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link aria-label="Mindoku home" className="flex items-center gap-3" href="/">
          <div className="grid h-9 w-9 place-items-center rounded-md border border-primary/30 bg-primary/10 text-sm font-semibold text-primary shadow-sm">
            M
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-semibold tracking-normal">Mindoku</div>
            <div className="hidden text-xs text-muted-foreground sm:block">Daily brain training</div>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                  isActive && "bg-secondary text-foreground",
                )}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <AuthStatus />
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/daily">Start Daily Challenge</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
