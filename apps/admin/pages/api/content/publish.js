import { requireAdmin } from "../../../lib/guard"
import { getIdeasDb } from "@/lib/ideas-server.mjs"
import { publishContent, serialize } from "@/lib/content/store.mjs"

export default async function handler(req, res) {
  if (!await requireAdmin(req, res)) return
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).end() }
  try { return res.json({ record: serialize(await publishContent(await getIdeasDb(), req.body || {})) }) }
  catch (error) { return res.status(error.status || 503).json({ error: error.status ? error.message : "Publishing failed. Your existing published content is unchanged." }) }
}
