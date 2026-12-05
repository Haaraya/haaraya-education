// ============================================================
// Haaraya - test-school-switch Edge Function
//
// POST { to: "teacher" | "school" | "parent" } with the caller's sign-in token.
// Switches between the three Haaraya Test School logins without typing a
// password. Returns { access_token, refresh_token, role }.
//
// Works ONLY for these three fixed test accounts. The caller must be one of
// them or a Haaraya admin, and the target must be one of them. No other
// account, school or pupil can be reached through this function.
// No email is sent.
// ============================================================
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const env = (k: string) => Deno.env.get(k) ?? "";
const ANON = env("SUPABASE_ANON_KEY") || "sb_publishable_qW4msFbGQ9QuqIZ6-G8QfA_JY_pvcsY";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const ALLOWED = ["https://haaraya.github.io", "http://localhost:8000", "http://127.0.0.1:8000", "http://localhost:8765"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ALLOWED.includes(o) ? o : ALLOWED[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

// The Haaraya Test School logins (auth user ids). Fixed; nothing else is reachable.
const TEST: Record<string, string> = {
  school:  "7e570000-0000-4000-8000-000000000001",
  teacher: "7e570000-0000-4000-8000-000000000002",
  parent:  "7e570000-0000-4000-8000-000000000003",
};
const TEST_IDS = Object.values(TEST);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  try {
    // 1. Caller: one of the test logins, or a Haaraya admin.
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: who, error: whoErr } = await admin.auth.getUser(token);
    if (whoErr || !who?.user) return json(req, { error: "Please sign in again." }, 401);
    let ok = TEST_IDS.includes(who.user.id);
    if (!ok) {
      const { data: me } = await admin.from("users").select("role").eq("auth_uid", who.user.id).maybeSingle();
      ok = !!me && me.role === "haaraya_admin";
    }
    if (!ok) return json(req, { error: "Not available for this account." }, 403);

    // 2. Target: one of the three test logins only.
    const body = await req.json().catch(() => ({}));
    const to = String(body.to || "");
    const targetId = TEST[to];
    if (!targetId) return json(req, { error: "Choose teacher, school admin or parent." }, 400);
    const { data: tu, error: tuErr } = await admin.auth.admin.getUserById(targetId);
    if (tuErr || !tu?.user?.email) return json(req, { error: "That test login is missing." }, 404);

    // 3. A one-time sign-in link for it, used here and never emailed.
    const { data: link, error: linkErr } = await admin.auth.admin.generateLink({ type: "magiclink", email: tu.user.email });
    const hash = link?.properties?.hashed_token;
    if (linkErr || !hash) return json(req, { error: "Couldn't switch just now." }, 500);
    const anon = createClient(env("SUPABASE_URL"), ANON, { auth: { persistSession: false } });
    const { data: v, error: vErr } = await anon.auth.verifyOtp({ type: "magiclink", token_hash: hash });
    if (vErr || !v?.session) return json(req, { error: "Couldn't switch just now." }, 500);

    return json(req, { access_token: v.session.access_token, refresh_token: v.session.refresh_token, role: to });
  } catch (_e) {
    return json(req, { error: "Couldn't switch just now." }, 500);
  }
});
