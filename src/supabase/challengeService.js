import { supabase } from "./supabaseClient";

// ✅ ACCEPT CHALLENGE
export const acceptChallenge = async (challengeId, userId) => {
  return await supabase.from("user_challenges").insert([
    {
      challenge_id: challengeId,
      user_id: userId,
      progress: 0,
      status: "active",
    },
  ]);
};

// ✅ GET USER CHALLENGES
export const getUserChallenges = async (userId) => {
  return await supabase
    .from("user_challenges")
    .select("*, challenges(*)")
    .eq("user_id", userId);
};

// ✅ UPDATE PROGRESS
export const updateProgress = async (id, progress) => {
  return await supabase
    .from("user_challenges")
    .update({ progress })
    .eq("id", id);
};