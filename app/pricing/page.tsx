import { BarChart3, Palette, Sparkles } from "lucide-react";

import { ProductPage } from "@/components/marketing/product-page";

export default function PricingPage() {
  return (
    <ProductPage
      badge="Freemium Concept"
      cards={[
        {
          icon: Sparkles,
          title: "Full AI Coach",
          description: "Pro can unlock deeper explanations, strategy review, and unlimited coaching.",
        },
        {
          icon: BarChart3,
          title: "Advanced stats",
          description: "Longitudinal sharpness trends can make the training story more tangible.",
        },
        {
          icon: Palette,
          title: "Premium skins",
          description: "Custom board treatments are a natural paid layer without blocking the core ritual.",
        },
      ]}
      description="Pricing is intentionally Stripe-ready but not integrated yet. The first milestone is a coherent product surface and polished core loop."
      primaryAction={{ href: "/daily", label: "Try Daily Challenge" }}
      title="A thoughtful upgrade path, without pressure."
    />
  );
}
