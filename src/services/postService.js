import { supabase } from "../supabase/supabaseClient";

// CREATE POST
export const createPost = async (post) => {
  const { data, error } = await supabase
    .from("posts")
    .insert([post]);

  return { data, error };
};

// GET POSTS
export const getPosts = async () => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  return { data, error };
};