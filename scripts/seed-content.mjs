import nextEnv from "@next/env"
nextEnv.loadEnvConfig(process.cwd())
const { getIdeasDb } = await import("../lib/ideas-server.mjs")
const { initializeContent } = await import("../lib/content/store.mjs")
const { seedRecords } = await import("../lib/content/seeds.mjs")
try {
  const db = await getIdeasDb()
  await initializeContent(db)
  let inserted = 0
  for (const record of seedRecords()) {
    const result = await db.collection("content").updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true })
    inserted += result.upsertedCount
  }
  console.log(`Content initialized: ${inserted} new records. Existing edits were preserved.`)
} catch {
  console.error("Content initialization failed. Check MongoDB configuration and connectivity.")
  process.exitCode = 1
} finally { await globalThis.__kefcoreIdeasMongo?.promise?.then(db => db.client.close()).catch(() => {}) }
