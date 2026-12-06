import GitHubProvider from "next-auth/providers/github"
import { adminIdentityAllowed, adminSessionAllowed, ownerAdapter, normalizeEmail, adminConfiguration } from "@/lib/content/admin-auth.mjs"

const ready = adminConfiguration()
export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  adapter: ownerAdapter(),
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login", error: "/login", verifyRequest: "/login?sent=1" },
  providers: [
    ...(ready.github ? [GitHubProvider({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET })] : []),
    ...(ready.email ? [{
      id: "email", name: "Email", type: "email", from: process.env.EMAIL_FROM, maxAge: 15 * 60,
      normalizeIdentifier: normalizeEmail,
      async sendVerificationRequest({ identifier, url }) {
        if (!adminIdentityAllowed("email", identifier)) throw new Error("Access denied")
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST", signal: AbortSignal.timeout(10000),
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [identifier], subject: "Sign in to KefCore Admin", text: `Sign in to your KefCore owner workspace:\n\n${url}\n\nThis link expires in 15 minutes and can be used once. If you didn't request it, ignore this email.` }),
        })
        if (!response.ok) throw new Error("Email delivery failed")
      },
    }] : []),
  ],
  callbacks: {
    async signIn({ account, profile, user, email }) {
      if (!ready.database || !ready.secret || !ready.origin) return false
      return adminIdentityAllowed(account?.provider || (email ? "email" : ""), account?.provider === "github" ? profile?.id : user?.email)
    },
    async jwt({ token, account, profile, user }) {
      if (account) token.owner = { provider: account.provider, identity: account.provider === "github" ? String(profile?.id) : normalizeEmail(user?.email) }
      return token
    },
    async session({ session, token }) {
      session.owner = token.owner
      session.isAdmin = adminSessionAllowed(session)
      return session
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/") && !url.startsWith("//")) return baseUrl + url
      try { if (new URL(url).origin === baseUrl) return url } catch {}
      return baseUrl
    },
  },
}
