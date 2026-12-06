import { requireAdmin } from "../../lib/guard"
import { getIdeasDb } from "@/lib/ideas-server.mjs"
import { listIdeas, moderateIdea } from "@/lib/content/moderation.mjs"

export const config = { api: { bodyParser: { sizeLimit: "2kb" } } }
export default async function handler(req, res) {
  if (!await requireAdmin(req, res)) return
  if (!["GET", "PATCH", "DELETE"].includes(req.method)) { res.setHeader("Allow", "GET, PATCH, DELETE"); return res.status(405).end() }
  try {
    const db = await getIdeasDb()
    return res.json(req.method === "GET" ? await listIdeas(db, req.query) : await moderateIdea(db, req.body || {}, req.method))
  } catch (error) { return res.status(error.status || 503).json({ error: error.status ? error.message : "Ideas could not be loaded or updated. Please retry." }) }
}
