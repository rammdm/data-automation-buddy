import { supabase } from "@/integrations/supabase/client";

/**
 * Convert a Bancamiga username (e.g. "OPERADOR01") into the synthetic
 * email used internally by Supabase Auth. Usernames are case-insensitive.
 */
export const usernameToEmail = (username: string) =>
  `${username.trim().toLowerCase()}@bancamiga.local`;

export async function signInWithUsername(username: string, password: string) {
  const email = usernameToEmail(username);
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

export async function signUpWithUsername(params: {
  username: string;
  password: string;
  fullName?: string;
  cargo?: string;
}) {
  const email = usernameToEmail(params.username);
  const { data, error } = await supabase.auth.signUp({
    email,
    password: params.password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      data: {
        username: params.username.trim(),
        full_name: params.fullName ?? "",
        cargo: params.cargo ?? "",
      },
    },
  });
  return { data, error };
}

export async function signOut() {
  await supabase.auth.signOut();
}
