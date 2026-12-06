import { getServerSession } from "next-auth/next"
import { authOptions } from "./auth"
import { adminSessionAllowed, adminSameOrigin } from "@/lib/content/admin-auth.mjs"

export async function requireAdmin(req, res) {
  res.setHeader("Cache-Control", "private, no-store")
  const session = await getServerSession(req, res, authOptions)
  if (!adminSessionAllowed(session)) { res.status(401).json({ error: "Sign in with your owner account." }); return false }
  if (!["GET", "HEAD"].includes(req.method) && !adminSameOrigin(req)) { res.status(403).json({ error: "Please use the admin app." }); return false }
  return true
}
export async function protectedPage({ req, res }) {
  res.setHeader("Cache-Control", "private, no-store")
  const session = await getServerSession(req, res, authOptions)
  return adminSessionAllowed(session) ? { props: {} } : { redirect: { destination: "/login", permanent: false } }
}
