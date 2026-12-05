import { requireAdmin } from "../../../lib/guard"
import { getIdeasDb } from "@/lib/ideas-server.mjs"
import { initializeContent, saveContent, serialize, deleteAppDraft } from "@/lib/content/store.mjs"

export const config = { api: { bodyParser: { sizeLimit: "512kb" } } }
export default async function handler(req, res) {
  if (!await requireAdmin(req, res)) return
  if (!["GET", "POST", "DELETE"].includes(req.method)) { res.setHeader("Allow", "GET, POST, DELETE"); return res.status(405).end() }
  try {
    const db = await getIdeasDb()
    await initializeContent(db)
    if (req.method === "GET") return res.json({ records: serialize(await db.collection("content").find({}).sort({ kind: 1, "draft.order": 1 }).toArray()) })
    if (req.method === "DELETE") return res.json(await deleteAppDraft(db, req.body || {}))
    const record = await saveContent(db, req.body || {})
    return res.json({ record: serialize(record) })
  } catch (error) { return res.status(error.status || 503).json({ error: error.status ? error.message : "Content could not be loaded, saved, or deleted. Check the database and retry." }) }
}
