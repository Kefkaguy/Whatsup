import { useEffect, useRef, useState } from "react"
import { loadTurnstile, turnstileErrorMessage } from "@/lib/turnstile-client"
import styles from "./IdeaBotCheck.module.css"

export default function IdeaBotCheck({ onToken, resetKey, siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "" }) {
  const container = useRef(null)
  const callback = useRef(onToken)
  const [size, setSize] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState("")
  useEffect(() => { callback.current = onToken }, [onToken])
  useEffect(() => {
    const element = container.current
    if (!element) return
    const measure = () => setSize(element.clientWidth < 300 ? "compact" : "flexible")
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    callback.current("")
    if (!siteKey || !size) return
    let mounted = true
    let widget
    let api
    setError(""); setStatus("loading")
    loadTurnstile().then(turnstile => {
      if (!mounted || !container.current) return
      api = turnstile
      widget = turnstile.render(container.current, {
        sitekey: siteKey, action: "submit-idea", size, theme: "light",
        retry: "auto", "retry-interval": 8000, "refresh-expired": "auto", "refresh-timeout": "auto",
        callback: token => { if (mounted) { callback.current(token); setStatus("verified"); setError("") } },
        "expired-callback": () => { if (mounted) { callback.current(""); setStatus("expired"); setError("Verification expired. Checking again…") } },
        "timeout-callback": () => { if (mounted) { callback.current(""); setStatus("error"); setError("The human check timed out. Please try again.") } },
        "error-callback": code => { if (mounted) { callback.current(""); setStatus("error"); setError(`${turnstileErrorMessage(code)}${code ? ` (${code})` : ""}`) } },
      })
      setStatus(value => value === "loading" ? "ready" : value)
    }).catch(() => {
      if (mounted) { callback.current(""); setStatus("error"); setError("The human check couldn’t load. Check your connection or content blocker, then try again.") }
    })
    return () => {
      mounted = false
      if (widget !== undefined) api?.remove(widget)
    }
  }, [siteKey, size, resetKey, attempt])

  return <div className={styles.check} role="group" aria-label="Human verification">
    <div ref={container} className={styles.widget} />
    {!siteKey ? <p className={styles.message} role="status">Human verification is temporarily unavailable. Please try again later.</p> : error ? <p className={styles.message} role={status === "expired" ? "status" : "alert"}>{error}</p> : <p className={styles.message} role="status">{status === "verified" ? "Human verification complete." : status === "loading" ? "Loading human verification…" : "Complete the human check above."}</p>}
    {siteKey && status === "error" && <button className={styles.retry} type="button" onClick={() => { callback.current(""); setAttempt(value => value + 1) }}>Try human check again</button>}
  </div>
}
