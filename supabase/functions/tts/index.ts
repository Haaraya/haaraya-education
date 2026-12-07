// ============================================================
// Haaraya - tts Edge Function
//
// POST { text }, signed in (any Haaraya account, pupils included).
// Returns { url } for a WAV clip of `text` in the programme voice.
// Each clip is made once with Gemini TTS and kept in the public
// `tts-cache` bucket under a hash of model + voice + style + text, so the
// same words are never paid for twice. The client (haaraya-tts.js) falls
// back to the device voice if this fails.
//
// Secrets: GEMINI_API_KEY (required). Optional: TTS_MODEL, TTS_VOICE, TTS_STYLE.
// Deploy with verify_jwt off; the user check below does the gating.
// ============================================================
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const env = (k: string) => Deno.env.get(k) ?? "";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const BUCKET = "tts-cache";
const MAX_CHARS = 600; // must match haaraya-tts.js
const MODEL = env("TTS_MODEL") || "gemini-3.8-flash-tts";
const VOICE = env("TTS_VOICE") || "Sami";
const STYLE = env("TTS_STYLE") ||
  "Warm, clear narration for a young child who is learning to read. Standard British English accent. " +
  "Slow, even pace. Every word fully articulated, with a small pause between sentences.";

const ALLOWED = ["https://haaraya.github.io", "http://localhost:8000", "http://127.0.0.1:8000", "http://localhost:8765"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ALLOWED.includes(o) ? o : ALLOWED[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Find the last audio item anywhere in the response (Interactions API puts it in
// steps[].content[] of the model_output step).
function findAudio(node: unknown): string | null {
  let found: string | null = null;
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    const o = n as Record<string, unknown>;
    if (typeof o.data === "string" && (o.type === "audio" || String(o.mime_type ?? o.mimeType ?? "").startsWith("audio"))) found = o.data;
    Object.values(o).forEach(walk);
  };
  walk(node);
  return found;
}

function b64ToBytes(b64: string) {
  const bin = atob(b64); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  try {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: who } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (!who || !who.user) return json(req, { error: "Please sign in." }, 401);

    const body = await req.json().catch(() => ({}));
    const text = String(body.text ?? "").replace(/\s+/g, " ").trim();
    if (!text) return json(req, { error: "No text." }, 400);
    if (text.length > MAX_CHARS) return json(req, { error: "Text too long." }, 400);

    const path = (await sha256([MODEL, VOICE, STYLE, text].join("\u0001"))) + ".wav";
    const pub = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

    // Already made?
    const head = await fetch(pub, { method: "HEAD" });
    if (head.ok) return json(req, { url: pub, cached: true });

    const key = env("GEMINI_API_KEY");
    if (!key) return json(req, { error: "TTS not configured." }, 503);
    const g = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        model: MODEL,
        input: [{ type: "text", text, annotations: [{ type: "speech_metadata", style: STYLE }] }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: VOICE }] },
      }),
    });
    const gj = await g.json().catch(() => null);
    if (!g.ok) return json(req, { error: "Gemini error", status: g.status, detail: gj }, 502);
    const b64 = findAudio(gj);
    if (!b64) return json(req, { error: "No audio in Gemini reply." }, 502);

    const up = await admin.storage.from(BUCKET).upload(path, b64ToBytes(b64), { contentType: "audio/wav", upsert: true });
    if (up.error) return json(req, { error: "Could not save clip.", detail: up.error.message }, 500);
    return json(req, { url: pub, cached: false });
  } catch (e) {
    return json(req, { error: String((e as Error)?.message ?? e) }, 500);
  }
});
