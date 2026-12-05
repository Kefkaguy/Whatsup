import { randomUUID } from "node:crypto"
import { getIdeasDb } from "../ideas-server.mjs"
import { schemas, publicationIssues } from "./schema.mjs"

export class ContentError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}
export async function initializeContent(db) {
  await db.collection("content").createIndex({ "draft.slug": 1 }, { unique: true, partialFilterExpression: { kind: "app" } })
}
export function serialize(document) {
  return JSON.parse(JSON.stringify(document))
}
export async function publishedContent(database = getIdeasDb) {
  const db = await database()
  const records = await db.collection("content").find({ published: { $ne: null } }, { projection: { kind: 1, published: 1 } }).toArray()
  const home = records.find(row => row.kind === "home")?.published
  const portfolio = records.find(row => row.kind === "portfolio")?.published
  if (!home || !portfolio) throw new ContentError("Site content needs to be initialized.", 503)
  return serialize({ home, portfolio, apps: records.filter(row => row.kind === "app").map(row => row.published).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)) })
}
export async function saveContent(db, { id, kind, draft, revision }) {
  if (!schemas[kind]) throw new ContentError("Unknown content type.")
  if (id !== undefined && (typeof id !== "string" || !id || id.length > 100)) throw new ContentError("Invalid content ID.")
  if (id && (!Number.isSafeInteger(revision) || revision < 1)) throw new ContentError("Invalid content revision.")
  const parsed = schemas[kind].safeParse(draft)
  if (!parsed.success) throw new ContentError(parsed.error.issues.map(item => `${item.path.join(".")}: ${item.message}`).join("\n"))
  const value = parsed.data
  const now = new Date().toISOString()
  if (!id) {
    if (kind !== "app") throw new ContentError("This page already exists.")
    const record = { _id: randomUUID(), kind, draft: value, published: null, revision: 1, createdAt: now, updatedAt: now }
    try { await db.collection("content").insertOne(record) } catch (error) { if (error.code === 11000) throw new ContentError("That app address is already in use.", 409); throw error }
    return record
  }
  const existing = await db.collection("content").findOne({ _id: id, kind })
  if (!existing) throw new ContentError("Content was not found.", 404)
  if (existing.lockedSlug && value.slug !== existing.lockedSlug) throw new ContentError("The address cannot change after first publication.")
  let updated
  try {
    updated = await db.collection("content").findOneAndUpdate({ _id: id, kind, revision }, { $set: { draft: value, updatedAt: now }, $inc: { revision: 1 } }, { returnDocument: "after" })
  } catch (error) { if (error.code === 11000) throw new ContentError("That app address is already in use.", 409); throw error }
  if (!updated) throw new ContentError("A newer revision exists. Reload before saving your changes.", 409)
  return updated
}
export async function deleteAppDraft(db, { id, revision }) {
  if (typeof id !== "string" || !id || id.length > 100 || !Number.isSafeInteger(revision) || revision < 1) throw new ContentError("Invalid content ID or revision.")
  const existing = await db.collection("content").findOne({ _id: id })
  if (!existing) throw new ContentError("App draft was not found.", 404)
  if (existing.kind !== "app") throw new ContentError("Only app drafts can be deleted.")
  if (existing.published) throw new ContentError("Unpublish this app before deleting its draft.", 409)
  if (existing.revision !== revision) throw new ContentError("A newer revision exists. Reload before deleting this draft.", 409)
  const deleted = await db.collection("content").findOneAndDelete({ _id: id, kind: "app", revision, published: null })
  if (!deleted) throw new ContentError("This app changed. Reload before deleting its draft.", 409)
  return { deletedId: id }
}
export async function publishContent(db, { id, revision, action }) {
  if (typeof id !== "string" || !id || id.length > 100 || !Number.isSafeInteger(revision) || revision < 1) throw new ContentError("Invalid content ID or revision.")
  const existing = await db.collection("content").findOne({ _id: id })
  if (!existing) throw new ContentError("Content was not found.", 404)
  if (existing.revision !== revision) throw new ContentError("A newer revision exists. Reload before publishing.", 409)
  if (action === "unpublish" && existing.kind !== "app") throw new ContentError("The homepage and portfolio must stay published.")
  if (action !== "publish" && action !== "unpublish") throw new ContentError("Unknown publishing action.")
  const draft = schemas[existing.kind].parse(existing.draft)
  if (action === "publish") {
    const issues = publicationIssues(existing.kind, draft)
    if (issues.length) throw new ContentError(issues.join("\n"))
  }
  const update = { published: action === "publish" ? draft : null, updatedAt: new Date().toISOString() }
  if (action === "publish") { update.publishedAt = update.updatedAt; if (existing.kind === "app") update.lockedSlug = draft.slug }
  const result = await db.collection("content").findOneAndUpdate({ _id: id, revision }, { $set: update, $inc: { revision: 1 } }, { returnDocument: "after" })
  if (!result) throw new ContentError("A newer revision exists. Reload before publishing.", 409)
  return result
}
