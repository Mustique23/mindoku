"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useMindokuStore } from "@/store/useMindokuStore";

export function ThemeToggle() {
  const { theme, setTheme } = useMindokuStore();
  const isLight = theme === "light";

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("mindoku-theme") === "light" ? "light" : "dark";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("light", savedTheme === "light");
  }, [setTheme]);

  function toggleTheme() {
    const nextTheme = isLight ? "dark" : "light";
    setTheme(nextTheme);
    window.localStorage.setItem("mindoku-theme", nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
  }

  return (
    <Button
      aria-label="Toggle theme"
      className="shrink-0"
      onClick={toggleTheme}
      size="icon"
      type="button"
      variant="ghost"
    >
      {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </Button>
  );
}
