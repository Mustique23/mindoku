import * as React from "react";

import { cn } from "@/lib/utils";

function PageShell({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <main className={cn("mx-auto w-full max-w-7xl px-4 pb-28 pt-8 sm:px-6 lg:px-8", className)} {...props} />;
}

function Section({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-12 md:py-16", className)} {...props} />;
}

export { PageShell, Section };
