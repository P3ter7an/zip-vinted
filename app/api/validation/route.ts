import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (env.EDIT_TOKEN && request.headers.get("X-Edition-Token") !== env.EDIT_TOKEN)
    return Response.json({ error: "Lien de consultation invalide" }, { status: 403 });
  const saved = await env.DB!.prepare("SELECT summary, saved_at FROM validations WHERE id = 1").first<{ summary: string; saved_at: string }>();
  return Response.json(saved ? { summary: saved.summary, savedAt: saved.saved_at } : { summary: "", savedAt: null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (env.EDIT_TOKEN && request.headers.get("X-Edition-Token") !== env.EDIT_TOKEN)
    return Response.json({ error: "Lien de validation invalide" }, { status: 403 });
  const body = await request.text();
  if (body.length > 70000) return Response.json({ error: "Réponse trop longue" }, { status: 413 });
  let data: unknown;
  try { data = JSON.parse(body); } catch { return Response.json({ error: "Format invalide" }, { status: 400 }); }
  if (!data || typeof data !== "object") return Response.json({ error: "Format invalide" }, { status: 400 });
  const { rows, summary } = data as { rows?: unknown; summary?: unknown };
  if (!rows || typeof rows !== "object" || Array.isArray(rows) || Object.keys(rows).length !== 16 || typeof summary !== "string" || summary.length > 15000)
    return Response.json({ error: "Réponse incomplète" }, { status: 400 });
  const savedAt = new Date().toISOString();
  await env.DB!.prepare("INSERT INTO validations (id, summary, rows, saved_at) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET summary = excluded.summary, rows = excluded.rows, saved_at = excluded.saved_at")
    .bind(summary, JSON.stringify(rows), savedAt).run();
  return Response.json({ savedAt }, { headers: { "Cache-Control": "no-store" } });
}
