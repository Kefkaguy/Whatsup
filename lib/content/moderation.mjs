import { ObjectId } from "mongodb"
import { serializeIdea } from "../ideas-server.mjs"
import { ContentError } from "./store.mjs"

export async function listIdeas(db, query = {}) {
  const status = ["pending", "approved", "rejected"].includes(query.status) ? query.status : "pending"
  const page = Math.max(1, Math.min(100000, Number.parseInt(query.page, 10) || 1))
  const search = String(query.search || "").trim().slice(0, 100)
  const filter = { status }
  if (search) {
    const regex = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    filter.$or = ["title", "description", "author"].map(key => ({ [key]: { $regex: regex, $options: "i" } }))
  }
  const [ideas, total, groups] = await Promise.all([
    db.collection("ideas").find(filter, { projection: { digest: 0 } }).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 25).limit(25).toArray(),
    db.collection("ideas").countDocuments(filter),
    db.collection("ideas").aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]).toArray(),
  ])
  return { ideas: ideas.map(serializeIdea), total, page, pages: Math.max(1, Math.ceil(total / 25)), counts: Object.fromEntries(groups.map(row => [row._id, row.count])) }
}
export async function moderateIdea(db, { id, status }, method) {
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) throw new ContentError("Invalid idea.")
  const filter = { _id: new ObjectId(id) }
  if (method === "DELETE") {
    const result = await db.collection("ideas").deleteOne(filter)
    if (!result.deletedCount) throw new ContentError("Idea was not found.", 404)
  } else {
    if (!["pending", "approved", "rejected"].includes(status)) throw new ContentError("Invalid review decision.")
    const result = await db.collection("ideas").updateOne(filter, { $set: { status, reviewedAt: new Date() } })
    if (!result.matchedCount) throw new ContentError("Idea was not found.", 404)
  }
  return { success: true }
}
