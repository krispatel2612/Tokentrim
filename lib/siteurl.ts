/** Public base URL: env var if it's real, else Vercel's production domain, else the request's own host. */
export function siteUrl(req?: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (env && !/localhost|127\.0\.0\.1/.test(env)) return env;

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL; // set by Vercel, no protocol
  if (prod) return `https://${prod}`;

  if (req) {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (host) {
      const proto = req.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
      return `${proto}://${host}`;
    }
  }
  return "http://localhost:3000";
}