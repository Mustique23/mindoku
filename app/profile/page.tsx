import { Flame, Gauge, MapPinned } from "lucide-react";

import { ProductPage } from "@/components/marketing/product-page";

export default function ProfilePage() {
  return (
    <ProductPage
      badge="Profile"
      cards={[
        {
          icon: Gauge,
          title: "Brain Sharpness",
          description: "A personal score that makes improvement visible over time.",
        },
        {
          icon: Flame,
          title: "Streak",
          description: "Daily completion will reinforce the habit loop without making the interface frantic.",
        },
        {
          icon: MapPinned,
          title: "City identity",
          description: "Profiles will include city selection for the competitive local leaderboard.",
        },
      ]}
      description="Profile is prepared for identity, streaks, city ranking, and progress stats. Supabase auth will arrive after the core game feels excellent."
      primaryAction={{ href: "/pricing", label: "See Pro Concept" }}
      title="Your training record will live here."
    />
  );
}
