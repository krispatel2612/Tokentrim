/** Tiny PostgREST client (no SDK dependency). Server-side only. */
export const supabaseConfigured = (): boolean =>
  !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function sb(path: string, init: RequestInit = {}): Promise<Response> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  // New-style sb_secret_ keys are not JWTs, so they go only in the apikey header.
  const auth: Record<string, string> = key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };
  return fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: key, ...auth, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
}