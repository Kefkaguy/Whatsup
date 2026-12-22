import Head from "next/head"
import { useState } from "react"
import { getServerSession } from "next-auth/next"
import { signIn } from "next-auth/react"
import { useRouter } from "next/router"
import { adminConfiguration, adminSessionAllowed, localAdminUrl } from "@/lib/content/admin-auth.mjs"
import { authOptions } from "../lib/auth"

export async function getServerSideProps({ req, res, resolvedUrl }) {
  res.setHeader("Cache-Control", "private, no-store")
  const address = localAdminUrl(req.headers.host, resolvedUrl)
  if (address) return { redirect: { destination: address, permanent: false } }
  const configuration = adminConfiguration()
  const configured = configuration.database && configuration.secret && configuration.origin
  if (configured && adminSessionAllowed(await getServerSession(req, res, authOptions))) return { redirect: { destination: "/", permanent: false } }
  return { props: { configured, emailReady: configuration.email, githubReady: configuration.github } }
}

const errors = {
  Verification: "That link has expired or was already used. Ask for a new one.",
  AccessDenied: "That account isn’t the owner account. Sign in to GitHub with the right account, or use your email.",
}

export default function Login({ configured, emailReady, githubReady }) {
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  async function send(event) {
    event.preventDefault(); setBusy(true); setError("")
    try {
      const result = await signIn("email", { email, callbackUrl: "/", redirect: false })
      if (!result?.ok || result.error) throw new Error("Couldn’t send the link. Check the address, or wait 15 minutes if you’ve asked for several.")
      await router.push("/login?sent=1")
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  const problem = error || (router.query.error && (errors[router.query.error] || "Sign-in didn’t work. Please try again."))
  return <div className="admin-login"><Head><title>Sign in | KefCore Admin</title><meta name="robots" content="noindex,nofollow" /></Head>
    <main>
      <h1>KefCore Admin</h1>
      {!configured && <p role="alert" className="admin-error">The admin isn’t set up yet. Follow docs/admin-setup.md to add the database, secret and address.</p>}
      {problem && <p className="admin-error" role="alert">{problem}</p>}
      {router.query.sent ? <div role="status"><h2>Check your email</h2><p>Open the link we sent you. It works once and expires in 15 minutes.</p><button className="secondary" onClick={() => router.replace("/login")}>Back to sign in</button></div> : <>
        <button className="primary" disabled={busy || !configured || !githubReady} onClick={() => { setBusy(true); signIn("github", { callbackUrl: "/" }).catch(() => { setBusy(false); setError("Couldn’t reach GitHub sign-in. Please try again.") }) }}>Sign in with GitHub</button>
        <p className="login-divider">or get a sign-in link by email</p>
        <form onSubmit={send}><label>Email<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label><button className="secondary" disabled={busy || !configured || !emailReady}>{busy ? "One moment…" : "Email me a link"}</button></form>
      </>}
    </main>
  </div>
}
