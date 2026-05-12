import { Brain, CalendarCheck, Trophy } from "lucide-react";

import { ProductPage } from "@/components/marketing/product-page";

export default function DailyPage() {
  return (
    <ProductPage
      badge="Daily Brain Challenge"
      cards={[
        {
          icon: CalendarCheck,
          title: "One puzzle for everyone",
          description: "The daily mode will use a shared puzzle so rankings feel fair and repeatable.",
        },
        {
          icon: Brain,
          title: "Brain Sharpness preview",
          description: "Completion will convert focus, speed, and accuracy into a clear score.",
        },
        {
          icon: Trophy,
          title: "Leaderboard ready",
          description: "Daily results will feed global and city rankings once persistence is added.",
        },
      ]}
      description="The daily challenge will become the central retention loop: one calm, competitive puzzle each day with scoring and a result moment."
      primaryAction={{ href: "/play", label: "Preview Focus Mode" }}
      secondaryAction={{ href: "/leaderboard", label: "View Rankings" }}
      title="Your daily mental gym is warming up."
    />
  );
}
