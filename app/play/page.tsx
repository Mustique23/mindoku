import { Bot, Keyboard, SquareStack } from "lucide-react";

import { ProductPage } from "@/components/marketing/product-page";

export default function PlayPage() {
  return (
    <ProductPage
      badge="Focus Mode"
      cards={[
        {
          icon: SquareStack,
          title: "Board-first interface",
          description: "The game surface will prioritize selected cells, related houses, and same-number focus.",
        },
        {
          icon: Keyboard,
          title: "Tactile input",
          description: "Keyboard and mobile number-pad controls are planned before backend complexity.",
        },
        {
          icon: Bot,
          title: "Coach panel",
          description: "The AI Coach will explain candidates and strategies through deterministic Sudoku logic.",
        },
      ]}
      description="This route is reserved for the playable Sudoku experience. The scaffold keeps the game logic separate so the board can be built cleanly next."
      primaryAction={{ href: "/daily", label: "Start Daily Challenge" }}
      title="A quiet place to train focus."
    />
  );
}
