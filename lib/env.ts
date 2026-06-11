const fallbackSupabaseUrl = "https://ieiahvhgmjojvfpvvyho.supabase.co";
const fallbackSupabasePublishableKey =
  "sb_publishable_PlYcLwMPkUVonP36NuN-0Q_57GDndc2";

export const env = {
  supabaseUrl:
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || fallbackSupabaseUrl,
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    fallbackSupabasePublishableKey,
};
