
import { supabase } from "../supabase/supabaseClient";

export const uploadFile = async (file) => {
  const { data, error } = await supabase.storage
    .from("images")
    .upload(`public/${Date.now()}-${file.name}`, file);

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from("images")
    .getPublicUrl(data.path);

  return urlData.publicUrl;
};