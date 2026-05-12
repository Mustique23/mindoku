import { MapPin, Medal, Timer } from "lucide-react";

import { ProductPage } from "@/components/marketing/product-page";

export default function LeaderboardPage() {
  return (
    <ProductPage
      badge="Async Competition"
      cards={[
        {
          icon: Medal,
          title: "Global ranking",
          description: "Players will compare Brain Sharpness, time, mistakes, and hint usage.",
        },
        {
          icon: MapPin,
          title: "City board",
          description: "City rankings give Mindoku a social layer without complex networking.",
        },
        {
          icon: Timer,
          title: "Today filter",
          description: "Daily leaderboards keep competition fresh and tied to the shared challenge.",
        },
      ]}
      description="Leaderboard architecture stays frontend-only for now, ready for Supabase once auth and profiles are introduced."
      primaryAction={{ href: "/daily", label: "Train Today" }}
      title="Compete on clarity, not noise."
    />
  );
}
