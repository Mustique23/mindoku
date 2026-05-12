export const cityOptions = ["Astana", "Almaty", "Shymkent", "Karaganda", "Other"] as const;

export type CityOption = (typeof cityOptions)[number];

export type MindokuProfile = {
  id: string;
  username: string;
  city: string;
  rating: number;
  streak_days: number;
  is_pro: boolean;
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
