import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type ProfilePersonalization = {
  focusPlan: string | null;
  isPro: boolean;
  trainingGoal: string | null;
};

export async function getCurrentProfilePersonalization(): Promise<ProfilePersonalization | null> {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    return null;
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !sessionData.session?.user.id) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("focus_plan, is_pro, training_goal")
    .eq("id", sessionData.session.user.id)
    .maybeSingle<{ focus_plan: string | null; is_pro: boolean | null; training_goal: string | null }>();

  if (error || !data) {
    return null;
  }

  return {
    focusPlan: data.focus_plan,
    isPro: data.is_pro ?? false,
    trainingGoal: data.training_goal,
  };
}
