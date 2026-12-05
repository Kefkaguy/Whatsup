import Head from "next/head"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/router"
import { adminConfiguration } from "@/lib/content/admin-auth.mjs"

export function getServerSideProps({ res }) {
  res.setHeader("Cache-Control", "private, no-store")
  const configuration = adminConfiguration()
  return { props: { configured: configuration.database && configuration.secret && configuration.origin, emailReady: configuration.email, githubReady: configuration.github } }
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
      if (!result?.ok || result.error) throw new Error("Couldn’t send a sign-in link. Check your owner address or try again later.")
      await router.push("/login?sent=1")
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  return <div className="admin-login"><Head><title>Sign in | KefCore Admin</title><meta name="robots" content="noindex,nofollow" /></Head><div className="login-story"><a className="admin-brand" href="https://www.kefcore.com"><span>K</span>KefCore</a><div><p>Your studio, behind the scenes.</p><h1>A little space<br />to make<br />things happen.</h1><p>Review ideas. Shape your apps.<br />Keep your corner of the web up to date.</p></div><small>KefCore owner workspace</small></div><main className="login-form"><div><span className="status-pill">Private workspace</span><h2>Welcome back.</h2><p>Sign in with your owner email or GitHub account.</p>{!configured && <p role="alert" className="admin-error">Owner access needs configuration. Follow the admin setup guide to connect the database, secret, and admin URL.</p>}{router.query.sent ? <div role="status" className="admin-notice"><strong>Check your inbox.</strong><p>Your sign-in link expires in 15 minutes. You can close this tab after opening it.</p><button onClick={() => router.replace("/login")}>Use another sign-in method</button></div> : <><form onSubmit={send}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Your owner email" /></label><button className="primary" disabled={busy || !configured || !emailReady}>{busy ? "Sending…" : "Email me a sign-in link"}</button></form><div className="login-divider">or</div><button className="github-button" disabled={busy || !configured || !githubReady} onClick={() => signIn("github", { callbackUrl: "/" })}>Continue with GitHub</button></>}{(error || router.query.error) && <p className="admin-error" role="alert">{error || (router.query.error === "Verification" ? "This link has expired or was already used. Request a new link." : "Sign-in failed. Use your configured owner account or request a new link.")}</p>}<p className="field-help">Only your configured owner identities have access.</p></div></main></div>
}
