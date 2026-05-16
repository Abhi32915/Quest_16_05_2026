import { supabase } from "../supabase/supabaseClient";

// SIGNUP
export const signupUser = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  return { data, error };
};

// LOGIN
export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
};

// LOGOUT
export const logoutUser = async () => {
  return await supabase.auth.signOut();
};