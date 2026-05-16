import { supabase } from "./supabaseClient";

// ✅ GET PROFILE
export const getProfile = async (userId) => {
  return await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
};

// ✅ UPDATE PROFILE (future use)
export const updateProfile = async (userId, updates) => {
  return await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId);
};