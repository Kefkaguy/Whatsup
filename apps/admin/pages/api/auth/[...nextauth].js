import NextAuth from "next-auth"
import { authOptions } from "../../../lib/auth"
import { adminSameOrigin, limitEmailRequest } from "@/lib/content/admin-auth.mjs"

const auth = NextAuth(authOptions)
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store")
  if (req.method === "POST") {
    if (!adminSameOrigin(req)) return res.status(403).json({ error: "Please use the admin app." })
    if (req.query.nextauth?.join("/") === "signin/email") {
      try {
        if (!await limitEmailRequest(req)) { res.setHeader("Retry-After", "900"); return res.status(429).json({ error: "Please wait before requesting another link." }) }
      } catch { return res.status(503).json({ error: "Sign-in is temporarily unavailable." }) }
    }
  }
  return auth(req, res)
}
