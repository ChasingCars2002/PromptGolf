import { createClient } from '@supabase/supabase-js';

// Vite exposes env vars prefixed with VITE_ at build time.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseEnabled = Boolean(url && anonKey);

export const supabase = supabaseEnabled
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Invoke the `verify-prompt` edge function. Falls back to `null` when the
 * client isn't configured so callers can degrade to local mock simulation.
 */
export async function verifyPromptViaEdge({ prompt, challengeId, runs = 3 }) {
  if (!supabase) return null;
  const { data, error } = await supabase.functions.invoke('verify-prompt', {
    body: { prompt, challengeId, runs },
  });
  if (error) throw error;
  return data;
}
