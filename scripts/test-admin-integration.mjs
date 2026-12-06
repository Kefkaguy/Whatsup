import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { createRequire } from "node:module"
import { createHash } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import { MongoMemoryServer } from "mongodb-memory-server"
import { MongoClient } from "mongodb"
import { seedRecords } from "../lib/content/seeds.mjs"
import { initializeContent } from "../lib/content/store.mjs"

const require = createRequire(import.meta.url)
const { encode } = require("next-auth/jwt")
const root = process.cwd()
const admin = "http://127.0.0.1:3411"
const website = "http://127.0.0.1:3410"
const secret = "isolated-admin-integration-secret-32-characters"
const mongo = await MongoMemoryServer.create()
const client = await new MongoClient(mongo.getUri()).connect()
const db = client.db("admin-integration")
await initializeContent(db)
await db.collection("content").insertMany(seedRecords())
await db.collection("ideas").insertOne({ title: "An isolated test idea", description: "A small everyday problem that could become an app.", category: "Everyday life", author: "Test visitor", status: "pending", createdAt: new Date(), digest: "test-idea" })
const env = { ...process.env, NODE_ENV: "production", VERCEL: "", MONGODB_URI: mongo.getUri(), MONGODB_DB: db.databaseName, NEXTAUTH_SECRET: secret, SITE_URL: website, NEXTAUTH_URL: admin, ADMIN_EMAIL: "hello@kefcore.com", IDEAS_ADMIN_GITHUB_ID: "123", GITHUB_ID: "isolated-test-client", GITHUB_SECRET: "isolated-test-secret", RESEND_API_KEY: "isolated-never-sent", EMAIL_FROM: "test@example.invalid", BLOB_READ_WRITE_TOKEN: "", PUBLIC_SITE_URL: website, ADMIN_APP_URL: "" }
const next = require.resolve("next/dist/bin/next")
const children = [
  spawn(process.execPath, [next, "start", "-p", "3410"], { cwd: root, env: { ...env, PORTFOLIO_BUILD_DIR: ".next-production-check" }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true }),
  spawn(process.execPath, [next, "start", "-p", "3411"], { cwd: root + "/apps/admin", env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true }),
]
let logs = ""
for (const child of children) { child.stdout.on("data", data => { logs += data }); child.stderr.on("data", data => { logs += data }); child.on("error", error => { logs += error.message }) }
async function ready(url) {
  const deadline = Date.now() + 30000
  while (Date.now() < deadline) { try { const response = await fetch(url); if (response.ok) return } catch {} await new Promise(resolve => setTimeout(resolve, 200)) }
  throw new Error("Test server did not start: " + logs.slice(-2000))
}
const token = await encode({ secret, token: { sub: "kefcore-owner", owner: { provider: "github", identity: "123" } }, maxAge: 3600 })
const cookie = `next-auth.session-token=${token}`
const headers = { Cookie: cookie, Origin: admin, "Content-Type": "application/json" }
async function api(path, method = "GET", body, extra = {}) {
  return fetch(admin + path, { method, headers: { ...headers, ...extra }, body: body ? JSON.stringify(body) : undefined, redirect: "manual" })
}
async function json(response, expected = 200) { assert.equal(response.status, expected, await response.clone().text()); return response.json() }
try {
  await Promise.all([ready(admin + "/login"), ready(website)])
  const providerResponse = await fetch(admin + "/api/auth/providers")
  const providers = await providerResponse.json()
  assert.ok(providers.github && providers.email)
  // Exercise the real NextAuth email callback without calling an external mail service.
  const email = "hello@kefcore.com"
  const raw = "isolated-one-time-sign-in-link"
  const hash = value => createHash("sha256").update(value + secret).digest("hex")
  await db.collection("admin_verification_tokens").insertOne({ identifier: email, token: hash(raw), expires: new Date(Date.now() + 60000) })
  const callback = value => `${admin}/api/auth/callback/email?email=${encodeURIComponent(email)}&token=${encodeURIComponent(value)}&callbackUrl=${encodeURIComponent(admin)}`
  const signedIn = await fetch(callback(raw), { redirect: "manual" })
  const sessionCookie = signedIn.headers.getSetCookie().find(value => value.startsWith("next-auth.session-token="))?.split(";")[0]
  assert.ok(sessionCookie, await signedIn.clone().text())
  const emailSession = await (await fetch(admin + "/api/auth/session", { headers: { Cookie: sessionCookie } })).json()
  assert.deepEqual(emailSession.owner, { provider: "email", identity: email })
  assert.equal((await fetch(admin + "/api/content", { headers: { Cookie: sessionCookie } })).status, 200)
  assert.match((await fetch(callback(raw), { redirect: "manual" })).headers.get("location"), /Verification/)
  await db.collection("admin_verification_tokens").insertOne({ identifier: email, token: hash("expired-link"), expires: new Date(Date.now() - 1000) })
  assert.match((await fetch(callback("expired-link"), { redirect: "manual" })).headers.get("location"), /Verification/)
  for (const path of ["/api/content", "/api/ideas"]) assert.equal((await fetch(admin + path)).status, 401)
  assert.equal((await fetch(admin + "/preview/home", { redirect: "manual" })).status, 307)
  const appsRedirect = await fetch(admin + "/apps", { redirect: "manual" })
  assert.equal(appsRedirect.status, 307, await appsRedirect.clone().text())
  assert.equal(appsRedirect.headers.get("location"), "/login")
  assert.equal((await fetch(admin + "/api/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "blob.generate-client-token", payload: { pathname: "media/example.png" } }) })).status, 401)
  const otherToken = await encode({ secret, token: { owner: { provider: "github", identity: "456" } } })
  assert.equal((await api("/api/content", "GET", undefined, { Cookie: `next-auth.session-token=${otherToken}` })).status, 401)
  assert.equal((await api("/api/content", "POST", {}, { Origin: website })).status, 403)
  assert.equal((await fetch(admin + "/api/content", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "app:boxspot", revision: 1 }) })).status, 401)
  assert.equal((await api("/api/content", "DELETE", { id: "app:boxspot", revision: 1 }, { Origin: website })).status, 403)
  assert.equal((await api("/api/content", "DELETE", { id: "app:boxspot", revision: 1 })).status, 409)
  const records = (await json(await api("/api/content"))).records
  assert.equal(records.length, 7)
  assert.equal((await api("/preview/home")).status, 200)
  assert.equal((await api("/preview/portfolio")).status, 200)
  assert.equal((await api("/preview/app%3Aboxspot")).status, 200)
  assert.equal((await api("/apps")).status, 200)
  const { ideas } = await json(await api("/api/ideas"))
  await json(await api("/api/ideas", "PATCH", { id: ideas[0].id, status: "approved" }))
  assert.ok((await (await fetch(website + "/api/ideas")).json()).ideas.some(idea => idea.id === ideas[0].id))
  await json(await api("/api/ideas", "DELETE", { id: ideas[0].id }))
  assert.equal((await (await fetch(website + "/api/ideas")).json()).ideas.length, 0)
  const source = records.find(record => record._id === "app:boxspot")
  let record = (await json(await api("/api/content", "POST", { kind: "app", draft: { ...source.draft, slug: "fresh-test-app", name: "Fresh integration app", order: 99 } }))).record
  assert.equal((await fetch(website + "/fresh-test-app")).status, 404)
  await json(await api("/api/content/publish", "POST", { id: record._id, revision: record.revision, action: "publish" }))
  assert.ok((await (await fetch(website + "/fresh-test-app")).text()).includes("Fresh integration app"))
  assert.ok((await (await fetch(website + "/support/fresh-test-app")).text()).includes("Fresh integration app"))
  assert.ok((await (await fetch(website)).text()).includes("Fresh integration app"))
  record = (await json(await api("/api/content"))).records.find(item => item._id === record._id)
  await json(await api("/api/content/publish", "POST", { id: record._id, revision: record.revision, action: "unpublish" }))
  assert.equal((await fetch(website + "/fresh-test-app")).status, 404)
  assert.equal((await fetch(website + "/support/fresh-test-app")).status, 404)
  record = (await json(await api("/api/content"))).records.find(item => item._id === record._id)
  await json(await api("/api/content", "DELETE", { id: record._id, revision: record.revision }))
  assert.equal((await json(await api("/api/content"))).records.some(item => item._id === record._id), false)
  assert.equal((await api(`/preview/${record._id}`)).status, 404)
  console.log("Integration checks passed: authenticated APIs, blocked identities/origins, private previews, idea moderation, app publish/unpublish/deletion, and dynamic public routes.")
  if (process.argv.includes("--serve")) {
    await mkdir("test-results", { recursive: true })
    await writeFile("test-results/admin-session.json", JSON.stringify({ admin, website, cookie }))
    console.log("Isolated browser fixture ready on ports 3410 and 3411. Session is in ignored test-results/admin-session.json.")
    await new Promise(resolve => { process.once("SIGINT", resolve); process.once("SIGTERM", resolve) })
  }
} finally {
  for (const child of children) child.kill()
  await Promise.allSettled(children.filter(child => child.exitCode === null).map(child => once(child, "exit")))
  await client.close(); await mongo.stop()
}
