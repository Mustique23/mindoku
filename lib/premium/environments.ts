export type PremiumEnvironmentId = "classic" | "midnight-neon" | "ember-ritual" | "zen-slate";

export type PremiumEnvironment = {
  id: PremiumEnvironmentId;
  name: string;
  description: string;
  accent: string;
  atmosphereClass: string;
  boardClass: string;
  previewClass: string;
  isPremium: boolean;
};

export const premiumEnvironmentStorageKey = "mindoku-premium-environment";

export const premiumEnvironments: PremiumEnvironment[] = [
  {
    accent: "Default",
    atmosphereClass: "",
    boardClass: "",
    description: "The original Mindoku focus surface.",
    id: "classic",
    isPremium: false,
    name: "Classic Focus",
    previewClass: "bg-[linear-gradient(135deg,rgb(99_102_241_/_0.20),rgb(15_23_42_/_0.72))]",
  },
  {
    accent: "Cyan / Violet",
    atmosphereClass:
      "bg-[radial-gradient(ellipse_at_50%_16%,rgb(34_211_238_/_0.12),transparent_28rem),linear-gradient(135deg,rgb(99_102_241_/_0.12),transparent_44%,rgb(34_211_238_/_0.08))]",
    boardClass:
      "border-cyan-300/35 shadow-[0_0_0_1px_rgb(34_211_238_/_0.10),0_28px_90px_rgb(34_211_238_/_0.12)]",
    description: "A crisp neon training surface for late focus sessions.",
    id: "midnight-neon",
    isPremium: true,
    name: "Midnight Neon",
    previewClass:
      "bg-[radial-gradient(circle_at_35%_22%,rgb(34_211_238_/_0.40),transparent_34%),linear-gradient(135deg,rgb(17_24_39),rgb(49_46_129))]",
  },
  {
    accent: "Amber / Indigo",
    atmosphereClass:
      "bg-[radial-gradient(ellipse_at_50%_12%,rgb(245_158_11_/_0.14),transparent_25rem),linear-gradient(135deg,rgb(245_158_11_/_0.08),transparent_42%,rgb(99_102_241_/_0.08))]",
    boardClass:
      "border-amber-300/35 shadow-[0_0_0_1px_rgb(245_158_11_/_0.10),0_28px_90px_rgb(245_158_11_/_0.11)]",
    description: "Warm ritual energy for deliberate daily training.",
    id: "ember-ritual",
    isPremium: true,
    name: "Ember Ritual",
    previewClass:
      "bg-[radial-gradient(circle_at_36%_24%,rgb(245_158_11_/_0.46),transparent_34%),linear-gradient(135deg,rgb(30_41_59),rgb(79_70_229_/_0.82))]",
  },
  {
    accent: "Slate / Teal",
    atmosphereClass:
      "bg-[radial-gradient(ellipse_at_50%_14%,rgb(20_184_166_/_0.10),transparent_30rem),linear-gradient(135deg,rgb(148_163_184_/_0.075),transparent_44%,rgb(20_184_166_/_0.07))]",
    boardClass:
      "border-teal-200/30 shadow-[0_0_0_1px_rgb(20_184_166_/_0.09),0_28px_90px_rgb(15_23_42_/_0.36)]",
    description: "Quiet slate contrast for low-noise, long-form clarity.",
    id: "zen-slate",
    isPremium: true,
    name: "Zen Slate",
    previewClass:
      "bg-[radial-gradient(circle_at_34%_22%,rgb(45_212_191_/_0.28),transparent_34%),linear-gradient(135deg,rgb(15_23_42),rgb(51_65_85))]",
  },
];

export const defaultPremiumEnvironment = premiumEnvironments[0];

export function getPremiumEnvironmentById(id?: string | null) {
  return premiumEnvironments.find((environment) => environment.id === id) ?? defaultPremiumEnvironment;
}

export function isPremiumEnvironmentId(id: string): id is PremiumEnvironmentId {
  return premiumEnvironments.some((environment) => environment.id === id);
}
