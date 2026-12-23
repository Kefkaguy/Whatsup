import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { MongoMemoryServer } from "mongodb-memory-server"
import { MongoClient } from "mongodb"
import { appSchema, safeLink, publicationIssues } from "../lib/content/schema.mjs"
import { seedRecords } from "../lib/content/seeds.mjs"
import { initializeContent, saveContent, publishContent, publishedContent, deleteAppDraft } from "../lib/content/store.mjs"
import { adminIdentityAllowed, adminSessionAllowed, adminSameOrigin, ownerAdapter, limitEmailRequest, localAdminUrl } from "../lib/content/admin-auth.mjs"
import { listIdeas, moderateIdea } from "../lib/content/moderation.mjs"
import { sameOrigin, submissionsReady } from "../lib/ideas-server.mjs"
import { adminAppUrl } from "../lib/content/cutover.mjs"

let server, client, db
before(async () => { server = await MongoMemoryServer.create(); client = await new MongoClient(server.getUri()).connect(); db = client.db("content-tests"); await initializeContent(db) })
after(async () => { await client?.close(); await server?.stop() })
const database = async () => db
const base = { slug: "sample-app", name: "Sample app", category: "Everyday life", collection: "app-store", status: "coming-soon", headline: "Make a little room", shortDescription: "A useful app for your day." }

test("migration preserves all existing content and is repeatable without overwriting edits", async () => {
  const records = seedRecords()
  assert.equal(records.length, 7)
  for (const record of records) await db.collection("content").updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true })
  await db.collection("content").updateOne({ _id: "home" }, { $set: { "draft.headline": "An edited headline" } })
  for (const record of seedRecords()) await db.collection("content").updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true })
  assert.equal((await db.collection("content").findOne({ _id: "home" })).draft.headline, "An edited headline")
  const content = await publishedContent(database)
  assert.equal(content.apps.length, 5)
  const kefcull = content.apps.find(app => app.slug === "kefcull")
  assert.equal(kefcull.artworkType, "standard")
  assert.deepEqual(kefcull.screenshots.map(image => image.url), ["/apps/kefcull-photos.jpg", "/apps/kefcull-lens.jpg", "/apps/kefcull-swipe.jpg"])
  assert.deepEqual(content.apps.find(app => app.slug === "boxspot").screenshots, [1, 2, 3])
  assert.notEqual(content.home.headline, "An edited headline")
})
test("drafts stay private, publication is explicit, and unpublishing keeps the draft", async () => {
  let record = await saveContent(db, { kind: "app", draft: base })
  assert.equal((await publishedContent(database)).apps.some(app => app.slug === base.slug), false)
  await assert.rejects(publishContent(db, { id: record._id, revision: record.revision, action: "publish" }), /icon/)
  const draft = { ...record.draft, iconPath: "/apps/boxspot-icon.jpg", heroImage: { url: "/apps/boxspot-1.jpg", alt: "Interface" }, faq: [{ question: "Need an account?", answer: "No." }] }
  record = await saveContent(db, { id: record._id, kind: "app", draft, revision: record.revision })
  record = await publishContent(db, { id: record._id, revision: record.revision, action: "publish" })
  assert.equal((await publishedContent(database)).apps.find(app => app.slug === base.slug).name, "Sample app")
  record = await saveContent(db, { id: record._id, kind: "app", draft: { ...record.draft, name: "Edited draft" }, revision: record.revision })
  assert.equal((await publishedContent(database)).apps.find(app => app.slug === base.slug).name, "Sample app")
  record = await publishContent(db, { id: record._id, revision: record.revision, action: "unpublish" })
  assert.equal(record.draft.name, "Edited draft")
  assert.equal((await publishedContent(database)).apps.some(app => app.slug === base.slug), false)
  await assert.rejects(saveContent(db, { id: record._id, kind: "app", draft: { ...record.draft, slug: "renamed-app" }, revision: record.revision }), /cannot change/)
})
test("concurrent saves and publishing reject stale revisions and duplicate app addresses", async () => {
  const record = await saveContent(db, { kind: "app", draft: { ...base, slug: "concurrent-app" } })
  const attempts = await Promise.allSettled(["First", "Second"].map(name => saveContent(db, { id: record._id, kind: "app", draft: { ...record.draft, name }, revision: record.revision })))
  assert.equal(attempts.filter(item => item.status === "fulfilled").length, 1)
  assert.equal(attempts.find(item => item.status === "rejected").reason.status, 409)
  await assert.rejects(publishContent(db, { id: record._id, revision: record.revision, action: "publish" }), error => error.status === 409)
  await assert.rejects(saveContent(db, { kind: "app", draft: { ...base, slug: "concurrent-app" } }), /already in use/)
})
test("homepage and portfolio drafts publish independently and cannot be unpublished", async () => {
  for (const id of ["home", "portfolio"]) {
    let record = await db.collection("content").findOne({ _id: id })
    record = await saveContent(db, { id, kind: id, draft: { ...record.draft, headline: "Updated " + id }, revision: record.revision })
    record = await publishContent(db, { id, revision: record.revision, action: "publish" })
    assert.equal((await publishedContent(database))[id].headline, "Updated " + id)
    await assert.rejects(publishContent(db, { id, revision: record.revision, action: "unpublish" }), /must stay published/)
  }
})
test("unpublished app drafts can be deleted without affecting live apps or stored images", async () => {
  const record = await saveContent(db, { kind: "app", draft: { ...base, slug: "delete-this-draft", iconImage: { url: "/apps/boxspot-icon.jpg", alt: "Shared icon" } } })
  const publishedBefore = await publishedContent(database)
  assert.deepEqual(await deleteAppDraft(db, { id: record._id, revision: record.revision }), { deletedId: record._id })
  assert.equal(await db.collection("content").findOne({ _id: record._id }), null)
  assert.deepEqual(await publishedContent(database), publishedBefore)
  const replacement = await saveContent(db, { kind: "app", draft: { ...base, slug: "delete-this-draft" } })
  assert.notEqual(replacement._id, record._id)
  await assert.rejects(deleteAppDraft(db, { id: record._id, revision: record.revision }), error => error.status === 404)
})
test("draft deletion rejects published apps, site pages, malformed requests, and stale revisions", async () => {
  const published = await db.collection("content").findOne({ _id: "app:boxspot" })
  await assert.rejects(deleteAppDraft(db, { id: published._id, revision: published.revision }), error => error.status === 409 && /Unpublish/.test(error.message))
  const home = await db.collection("content").findOne({ _id: "home" })
  await assert.rejects(deleteAppDraft(db, { id: home._id, revision: home.revision }), /Only app drafts/)
  await assert.rejects(deleteAppDraft(db, { id: { $ne: null }, revision: 1 }), /Invalid/)
  await assert.rejects(deleteAppDraft(db, { id: "test", revision: 0 }), /Invalid/)
  const draft = await saveContent(db, { kind: "app", draft: { ...base, slug: "stale-delete-draft" } })
  const updated = await saveContent(db, { id: draft._id, kind: "app", draft: { ...draft.draft, name: "Newer changes" }, revision: draft.revision })
  await assert.rejects(deleteAppDraft(db, { id: draft._id, revision: draft.revision }), error => error.status === 409)
  assert.equal((await db.collection("content").findOne({ _id: draft._id })).draft.name, "Newer changes")
  await deleteAppDraft(db, { id: updated._id, revision: updated.revision })
})
test("an app published during draft deletion cannot be removed", async () => {
  const record = await saveContent(db, { kind: "app", draft: { ...base, slug: "publish-delete-race" } })
  const collection = db.collection("content")
  const racingDb = { collection: () => ({
    findOne: (...args) => collection.findOne(...args),
    async findOneAndDelete(filter) {
      await collection.updateOne({ _id: record._id }, { $set: { published: record.draft }, $inc: { revision: 1 } })
      return collection.findOneAndDelete(filter)
    },
  }) }
  await assert.rejects(deleteAppDraft(racingDb, { id: record._id, revision: record.revision }), error => error.status === 409)
  assert.ok((await collection.findOne({ _id: record._id })).published)
})
test("content rejects reserved addresses, unsafe links, arbitrary media, and invalid themes", () => {
  for (const slug of ["ideas", "api", "admin", "support", "portfolio", "windows", "privacy", "services", "../escape"]) assert.equal(appSchema.safeParse({ ...base, slug }).success, false)
  for (const href of ["javascript:alert(1)", "//evil.com", "/\\evil.com", "http://evil.com", "data:text/html,test"]) assert.equal(safeLink.safeParse(href).success, false)
  for (const url of ["https://evil.com/image.jpg", "data:image/png;base64,abc", "/api/private"]) assert.equal(appSchema.safeParse({ ...base, iconImage: { url, alt: "" } }).success, false)
  assert.equal(appSchema.safeParse({ ...base, colors: { background: "red", text: "#ffffff", accent: "#123456" } }).success, false)
  assert.ok(publicationIssues("app", appSchema.parse({ ...base, status: "released" })).some(issue => issue.includes("download")))
})
test("owner authorization accepts exactly the configured email and stable GitHub ID", () => {
  const env = { ADMIN_EMAIL: "hello@kefcore.com", IDEAS_ADMIN_GITHUB_ID: "123" }
  assert.equal(adminIdentityAllowed("email", " Hello@KefCore.com ", env), true)
  assert.equal(adminIdentityAllowed("github", 123, env), true)
  for (const [provider, identity] of [["email", "someone@example.com"], ["email", "hello+admin@kefcore.com"], ["github", "Kefkaguy"], ["github", "456"], ["google", "hello@kefcore.com"]]) assert.equal(adminIdentityAllowed(provider, identity, env), false)
  assert.equal(adminSessionAllowed({ isAdmin: true }, env), false)
  assert.equal(adminSessionAllowed({ owner: { provider: "github", identity: "123" } }, env), true)
  assert.equal(adminSessionAllowed({ owner: { provider: "github", identity: "123" } }, { ...env, IDEAS_ADMIN_GITHUB_ID: "456" }), false)
})
test("both allowed identities resolve to the same owner and email tokens are single use and expire", async () => {
  const adapter = ownerAdapter(database, { ADMIN_EMAIL: "hello@kefcore.com", IDEAS_ADMIN_GITHUB_ID: "123" })
  const emailUser = await adapter.getUserByEmail("hello@kefcore.com")
  assert.equal((await adapter.getUserByAccount({ provider: "github", providerAccountId: "123" })).id, emailUser.id)
  assert.equal(await adapter.getUserByEmail("stranger@example.com"), null)
  await assert.rejects(adapter.createVerificationToken({ identifier: "stranger@example.com", token: "hash", expires: new Date(Date.now() + 10000) }), /Access denied/)
  const token = { identifier: "hello@kefcore.com", token: "hashed-token", expires: new Date(Date.now() + 60000) }
  await adapter.createVerificationToken(token)
  assert.equal(await adapter.useVerificationToken({ identifier: token.identifier, token: "wrong" }), null)
  const used = await Promise.all([adapter.useVerificationToken(token), adapter.useVerificationToken(token)])
  assert.equal(used.filter(Boolean).length, 1)
  const expired = { ...token, token: "expired", expires: new Date(Date.now() - 1000) }
  await adapter.createVerificationToken(expired)
  assert.equal(await adapter.useVerificationToken(expired), null)
})
test("admin and public writes require their own origins and public submissions do not depend on admin credentials", async () => {
  const env = { NEXTAUTH_URL: "https://admin.kefcore.com", SITE_URL: "https://www.kefcore.com", MONGODB_URI: "mongodb://test", TURNSTILE_SECRET_KEY: "test", NEXT_PUBLIC_TURNSTILE_SITE_KEY: "test", IDEAS_IP_HASH_SECRET: "x".repeat(32) }
  const req = origin => ({ headers: { origin } })
  assert.equal(adminSameOrigin(req(env.NEXTAUTH_URL), env), true)
  assert.equal(adminSameOrigin(req(env.SITE_URL), env), false)
  assert.equal(sameOrigin(req(env.SITE_URL), env), true)
  assert.equal(sameOrigin(req(env.NEXTAUTH_URL), env), false)
  assert.equal(submissionsReady(env), true)
  const request = { headers: {}, socket: { remoteAddress: "192.0.2.44" } }
  const attempts = await Promise.all(Array.from({ length: 7 }, () => limitEmailRequest(request, database)))
  assert.equal(attempts.filter(Boolean).length, 5)
})
test("ideas search is literal, paginated, and moderation controls public visibility", async () => {
  const ideas = Array.from({ length: 27 }, (_, index) => ({ title: `Idea ${index}`, description: index === 0 ? "An idea with .* characters" : "A useful suggestion", author: "", category: "Everyday life", status: "pending", createdAt: new Date(), digest: "private" }))
  const inserted = await db.collection("ideas").insertMany(ideas)
  const first = await listIdeas(db, {})
  assert.equal(first.ideas.length, 25)
  assert.equal(first.pages, 2)
  assert.equal(first.ideas.some(item => "digest" in item), false)
  assert.equal((await listIdeas(db, { page: 2 })).ideas.length, 2)
  assert.equal((await listIdeas(db, { search: ".*" })).total, 1)
  const id = inserted.insertedIds[0].toString()
  await moderateIdea(db, { id, status: "approved" }, "PATCH")
  assert.equal((await listIdeas(db, { status: "approved" })).total, 1)
  await moderateIdea(db, { id, status: "rejected" }, "PATCH")
  assert.equal((await listIdeas(db, { status: "approved" })).total, 0)
  await moderateIdea(db, { id }, "DELETE")
  await assert.rejects(moderateIdea(db, { id }, "DELETE"), error => error.status === 404)
})
test("public content fails closed when the database or initial migration is unavailable", async () => {
  await assert.rejects(publishedContent(async () => { throw new Error("offline") }), /offline/)
  await assert.rejects(publishedContent(async () => client.db("uninitialized")), error => error.status === 503)
})
test("cutover is opt-in and only accepts a canonical admin origin", () => {
  assert.equal(adminAppUrl({}), null)
  assert.equal(adminAppUrl({ ADMIN_APP_URL: "https://admin.kefcore.com", NODE_ENV: "production" }), "https://admin.kefcore.com")
  for (const value of ["javascript:alert(1)", "https://user:password@admin.kefcore.com", "https://admin.kefcore.com/ideas", "http://admin.kefcore.com"]) assert.equal(adminAppUrl({ ADMIN_APP_URL: value, NODE_ENV: "production" }), null)
})

test("the admin sends the other local name to the configured address and never redirects elsewhere", () => {
  const local = { NEXTAUTH_URL: "http://127.0.0.1:3001" }
  assert.equal(localAdminUrl("localhost:3001", "/login?error=AccessDenied", local), "http://127.0.0.1:3001/login?error=AccessDenied")
  assert.equal(localAdminUrl("127.0.0.1:3001", "/login", local), null)
  assert.equal(localAdminUrl("localhost:3002", "/login", local), null)
  assert.equal(localAdminUrl("example.com:3001", "/login", local), null)
  assert.equal(localAdminUrl("localhost:3001", "//example.com", local), "http://127.0.0.1:3001/")
  assert.equal(localAdminUrl("localhost:3001", "/login", { NEXTAUTH_URL: "https://admin.kefcore.com" }), null)
  assert.equal(localAdminUrl(undefined, "/login", local), null)
})
