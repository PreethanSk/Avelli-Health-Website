/**
 * The Worker behind anveli.emplotec.com. The site itself is the static export
 * in `out/`; this only stores waitlist signups (D1) and stops a missing
 * `/_next/static/*` file from being cached as if it were permanent.
 */

type Statement = { bind(...values: unknown[]): Statement; run(): Promise<unknown> };

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  WAITLIST_DB: { prepare(query: string): Statement };
  WAITLIST_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY = 2048;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const text = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;

async function waitlist(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return json(405, { ok: false });

  // Only this site's own pages may post here.
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) return json(403, { ok: false });

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!(await env.WAITLIST_LIMIT.limit({ key: ip })).success) return json(429, { ok: false });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return json(400, { ok: false });
  }

  const email = text(body.email, 255)?.toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return json(400, { ok: false });

  // One row per email: the first source is kept, a later interest is added.
  await env.WAITLIST_DB.prepare(
    `INSERT INTO waitlist (email, source, interest) VALUES (?1, ?2, ?3)
     ON CONFLICT (email) DO UPDATE SET
       source = COALESCE(waitlist.source, excluded.source),
       interest = COALESCE(excluded.interest, waitlist.interest),
       updated_at = datetime('now')`,
  )
    .bind(email, text(body.source, 64), text(body.interest, 128))
    .run();

  return json(200, { ok: true });
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/waitlist") return waitlist(request, env);

    const response = await env.ASSETS.fetch(request);
    // A 404 during a deploy must not inherit the year-long cache from _headers.
    if (response.status === 404 && pathname.startsWith("/_next/static/")) {
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "no-store");
      return new Response(response.body, { status: 404, headers });
    }
    return response;
  },
};

export default worker;
