import type { SupabaseClient, User } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";
import type { MaleSummary, Profile, ScoreRequest, Wallet } from "@/lib/copy";

export type AppSupabaseClient = SupabaseClient<Database>;

export type SessionProfile = {
  user: User | null;
  profile: Profile | null;
};

export type ProfileSummary = Pick<Profile, "id" | "display_name" | "gender">;

export type FemaleRequestRow = ScoreRequest & {
  receiver: ProfileSummary | null;
};

export type MaleRequestRow = ScoreRequest & {
  giver: ProfileSummary | null;
};

export async function getSessionProfile(
  supabase: AppSupabaseClient,
): Promise<SessionProfile> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile };
}

export async function getMaleProfiles(supabase: AppSupabaseClient) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, gender")
    .eq("gender", "male")
    .order("display_name", { ascending: true });

  return {
    data: (data ?? []) as ProfileSummary[],
    error,
  };
}

export async function getWallet(supabase: AppSupabaseClient) {
  const { data, error } = await supabase.rpc("get_my_wallet");

  return {
    data: (data?.[0] ?? {
      total_points: 100,
      used_points: 0,
      available_points: 100,
    }) as Wallet,
    error,
  };
}

export async function getFemaleRequests(supabase: AppSupabaseClient) {
  const { data, error } = await supabase
    .from("score_requests")
    .select(
      "*, receiver:profiles!score_requests_receiver_id_fkey(id, display_name, gender)",
    )
    .order("created_at", { ascending: false });

  return {
    data: (data ?? []) as FemaleRequestRow[],
    error,
  };
}

export async function getMalePendingRequests(supabase: AppSupabaseClient) {
  const { data, error } = await supabase
    .from("score_requests")
    .select(
      "*, giver:profiles!score_requests_giver_id_fkey(id, display_name, gender)",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return {
    data: (data ?? []) as MaleRequestRow[],
    error,
  };
}

export async function getMaleHistory(supabase: AppSupabaseClient) {
  const { data, error } = await supabase
    .from("score_requests")
    .select(
      "*, giver:profiles!score_requests_giver_id_fkey(id, display_name, gender)",
    )
    .in("status", ["accepted", "revoked"])
    .order("created_at", { ascending: false });

  return {
    data: (data ?? []) as MaleRequestRow[],
    error,
  };
}

export async function getMaleSummary(
  supabase: AppSupabaseClient,
  maleId: string,
) {
  const { data, error } = await supabase.rpc("get_male_summary", {
    p_male_id: maleId,
  });

  return {
    data: (data?.[0] ?? null) as MaleSummary | null,
    error,
  };
}
