import NextAuth from "next-auth"
import { adminAuthReady, authOptions } from "@/lib/auth"
import { adminAppUrl } from "@/lib/content/cutover.mjs"

export default function handler(req, res) {
  if (adminAppUrl()) return res.status(410).json({ error: "Sign in through the separate admin app." })
  if (!adminAuthReady()) return res.status(503).json({ error: "Sign-in is not available yet." })
  return NextAuth(req, res, authOptions)
}
