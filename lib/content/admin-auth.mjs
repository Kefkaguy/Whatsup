import { createHash, randomUUID } from "node:crypto"
import { getIdeasDb, consumeQuota, clientIp } from "../ideas-server.mjs"

export const normalizeEmail = value => typeof value === "string" ? value.trim().toLowerCase() : ""
export function adminIdentityAllowed(provider, identity, env = process.env) {
  if (provider === "email") return Boolean(env.ADMIN_EMAIL) && normalizeEmail(identity) === normalizeEmail(env.ADMIN_EMAIL)
  return provider === "github" && /^[1-9]\d*$/.test(env.IDEAS_ADMIN_GITHUB_ID || "") && String(identity) === env.IDEAS_ADMIN_GITHUB_ID
}
export function adminConfiguration(env = process.env) {
  return {
    database: Boolean(env.MONGODB_URI),
    secret: Boolean(env.NEXTAUTH_SECRET?.length >= 32),
    origin: (() => { try { const u = new URL(env.NEXTAUTH_URL); const local = env.VERCEL !== "1" && ["localhost", "127.0.0.1"].includes(u.hostname); return !u.username && !u.password && !u.search && !u.hash && u.pathname === "/" && (u.protocol === "https:" || u.protocol === "http:" && (env.NODE_ENV !== "production" || local)) } catch { return false } })(),
    email: Boolean(env.ADMIN_EMAIL && env.RESEND_API_KEY && env.EMAIL_FROM),
    github: Boolean(env.GITHUB_ID && env.GITHUB_SECRET && /^[1-9]\d*$/.test(env.IDEAS_ADMIN_GITHUB_ID || "")),
  }
}
export function adminSessionAllowed(session, env = process.env) {
  const owner = session?.owner
  return Boolean(owner && adminIdentityAllowed(owner.provider, owner.identity, env))
}
export function adminSameOrigin(req, env = process.env) {
  try { return new URL(req.headers.origin).origin === new URL(env.NEXTAUTH_URL).origin && req.headers["sec-fetch-site"] !== "cross-site" } catch { return false }
}
export async function limitEmailRequest(req, database = getIdeasDb) {
  const db = await database()
  const ip = clientIp(req)
  const key = createHash("sha256").update(ip).digest("hex")
  const ipLimit = await consumeQuota(db, key, "admin-email", 5, 15 * 60000)
  const inboxLimit = await consumeQuota(db, "owner", "admin-email", 10, 60 * 60000)
  return ipLimit.allowed && inboxLimit.allowed
}

// One owner, two explicitly authorized identities. No public account linking.
export function ownerAdapter(database = getIdeasDb, env = process.env) {
  const owner = async () => {
    const db = await database()
    const user = { id: "kefcore-owner", email: normalizeEmail(env.ADMIN_EMAIL), emailVerified: new Date(), name: "KefCore owner", image: null }
    await db.collection("admin_users").updateOne({ _id: user.id }, { $set: user }, { upsert: true })
    return user
  }
  return {
    async createUser(user) { if (!adminIdentityAllowed("email", user.email, env)) throw new Error("Access denied"); return owner() },
    async getUser(id) { return id === "kefcore-owner" ? owner() : null },
    async getUserByEmail(email) { return adminIdentityAllowed("email", email, env) ? owner() : null },
    async getUserByAccount({ provider, providerAccountId }) { return adminIdentityAllowed(provider, providerAccountId, env) ? owner() : null },
    async updateUser(user) { if (user.id !== "kefcore-owner") throw new Error("Access denied"); return owner() },
    async linkAccount(account) { if (!adminIdentityAllowed(account.provider, account.providerAccountId, env)) throw new Error("Access denied"); return account },
    async createVerificationToken(token) {
      if (!adminIdentityAllowed("email", token.identifier, env)) throw new Error("Access denied")
      const db = await database()
      await db.collection("admin_verification_tokens").createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
      await db.collection("admin_verification_tokens").insertOne({ _id: randomUUID(), ...token })
      return token
    },
    async useVerificationToken({ identifier, token }) {
      const db = await database()
      const result = await db.collection("admin_verification_tokens").findOneAndDelete({ identifier, token })
      if (!result || result.expires <= new Date()) return null
      return { identifier: result.identifier, token: result.token, expires: result.expires }
    },
  }
}

// "localhost" and "127.0.0.1" are the same machine but separate sites to a browser, so sign-in
// only works on the one in NEXTAUTH_URL. Returns where to send a visitor using the other name.
export function localAdminUrl(host, path = "/", env = process.env) {
  try {
    const loopback = ["localhost", "127.0.0.1"]
    const expected = new URL(env.NEXTAUTH_URL), actual = new URL(`http://${host}`)
    if (!loopback.includes(expected.hostname) || !loopback.includes(actual.hostname)) return null
    if (expected.hostname === actual.hostname || expected.port !== actual.port) return null
    return expected.origin + (/^\/(?!\/)/.test(path) ? path : "/")
  } catch { return null }
}
