import { supabase } from "@/lib/supabaseClient";
export async function getUserRole(userId) {
  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    userId = user.id;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (error || !data) {
    return "user"; // Standard fallback
  }

  return data.role;
}