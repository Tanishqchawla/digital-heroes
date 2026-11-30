import { createBrowserClient } from "@supabase/ssr";

let supabaseClient;

export function getSupabaseBrowserClient() {
  if (!supabaseClient) {
    supabaseClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    );
  }

  return supabaseClient;
}

export const supabase = getSupabaseBrowserClient();