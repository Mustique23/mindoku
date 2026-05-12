import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { ThemeScript } from "@/components/layout/theme-script";

import "./globals.css";

export const metadata: Metadata = {
  title: "Mindoku | Daily brain training through Sudoku",
  description:
    "Mindoku is a cognitive training platform disguised as Sudoku, with daily challenges, Brain Sharpness, and explainable AI coaching.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
