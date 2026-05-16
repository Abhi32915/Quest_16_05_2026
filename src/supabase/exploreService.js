import { supabase } from "./supabaseClient";

// ✅ GET ALL PLACES
export const getExplorePlaces = async () => {
  return await supabase
    .from("explore_places")
    .select("*")
    .order("created_at", { ascending: false });
};

// 🔍 SEARCH
export const searchPlaces = async (query) => {
  return await supabase
    .from("explore_places")
    .select("*")
    .ilike("title", `%${query}%`);
};

// 🧭 FILTER BY CATEGORY
export const filterByCategory = async (category) => {
  return await supabase
    .from("explore_places")
    .select("*")
    .contains("hashtags", [category]);
};

// 📩 USER REQUEST
// export const createExploreRequest = async (data) => {
//   return await supabase.from("explore_requests").insert([data]);
// };

// ✅ INSERT INTO explore TABLE
export const createExplore = async (data) => {
  const { error } = await supabase
    .from("explore_requests")
    .insert([data]);

  return { error };
};