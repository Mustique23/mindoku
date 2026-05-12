import { BarChart3, CalendarDays, CircleUserRound, Home, Play, Trophy } from "lucide-react";

export const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/daily", label: "Daily", icon: CalendarDays },
  { href: "/play", label: "Focus", icon: Play },
  { href: "/leaderboard", label: "Rank", icon: Trophy },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
  { href: "/pricing", label: "Pro", icon: BarChart3 },
] as const;
