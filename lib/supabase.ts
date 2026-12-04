import { SUPABASE_PUBLIC_KEY } from "@/lib/supabaseConfig";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  SUPABASE_PUBLIC_KEY;

export function createSupabaseClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}

export const supabase = createSupabaseClient();