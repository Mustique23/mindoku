"use client";

import { create } from "zustand";

type ThemeMode = "dark" | "light";

type MindokuState = {
  theme: ThemeMode;
  dailyStreak: number;
  brainSharpness: number;
  setTheme: (theme: ThemeMode) => void;
};

export const useMindokuStore = create<MindokuState>((set) => ({
  theme: "dark",
  dailyStreak: 7,
  brainSharpness: 84,
  setTheme: (theme) => set({ theme }),
}));
