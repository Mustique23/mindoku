export const cityOptions = ["Astana", "Almaty", "Shymkent", "Karaganda", "Other"] as const;

export type CityOption = (typeof cityOptions)[number];

export type MindokuProfile = {
  id: string;
  username: string;
  city: string;
  rating: number;
  streak_days: number;
  is_pro: boolean;
  training_goal?: string | null;
  distraction_window?: string | null;
  daily_minutes?: number | null;
  focus_plan?: string | null;
  recommended_difficulty?: string | null;
  onboarding_completed?: boolean | null;
  onboarding_completed_at?: string | null;
  created_at: string;
  updated_at?: string;
};

export type ProfileFormValues = {
  username: string;
  city: CityOption;
  customCity: string;
};

export function isCityOption(value: string): value is CityOption {
  return cityOptions.includes(value as CityOption);
}

export function isCompleteProfile(profile: MindokuProfile | null) {
  return Boolean(profile?.username && profile.city);
}
