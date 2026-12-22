import Head from "next/head"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/router"
import { signOut } from "next-auth/react"
import { ChevronRight, Smartphone } from "lucide-react"
import ContentEditor, { newApp } from "./ContentEditor"
import IdeasInbox from "./IdeasInbox"

const navigation = [["", "Start"], ["apps", "Apps"], ["home", "Home page"], ["portfolio", "Portfolio"], ["ideas", "Ideas"]]
const publicSite = "https://www.kefcore.com"

function Row({ href, title, text, image }) {
  return <Link href={href} className="row">{image}<span><strong>{title}</strong><small>{text}</small></span><ChevronRight size={22} aria-hidden="true" /></Link>
}

export default function Dashboard() {
  const router = useRouter()
  const parts = router.query.section || []
  const section = parts[0] || ""
  const [records, setRecords] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const flash = useRef(null)
  const [error, setError] = useState("")
  const request = useCallback(async (url, options = {}) => {
    const response = await fetch(url, { ...options, headers: options.body ? { "Content-Type": "application/json" } : undefined, body: options.body ? JSON.stringify(options.body) : undefined })
    if (response.status === 401) { window.location.assign("/login"); throw new Error("You were signed out. Sign in again.") }
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || "That didn’t work. Please try again.")
    return data
  }, [])
  const load = useCallback(async () => {
    setLoading(true); setError("")
    const results = await Promise.allSettled([request("/api/content"), request("/api/ideas?status=pending")])
    if (results[0].status === "fulfilled") setRecords(results[0].value.records)
    else setError(results[0].reason.message)
    if (results[1].status === "fulfilled") setCounts(results[1].value.counts)
    else setError(previous => previous || results[1].reason.message)
    setLoading(false)
  }, [request])
  useEffect(() => { load() }, [load])
  function onSaved(record) { setRecords(old => [...old.filter(item => item._id !== record._id), record]) }
  function onDeleted(id) {
    setRecords(old => old.filter(item => item._id !== id))
    router.replace("/apps?deleted=1")
  }
  const apps = records.filter(record => record.kind === "app").sort((a, b) => a.draft.order - b.draft.order || a.draft.name.localeCompare(b.draft.name))
  const isEditor = section === "apps" && parts[1] || ["home", "portfolio"].includes(section)
  const record = section === "apps" ? parts[1] === "new" ? newApp() : records.find(row => row._id === parts[1]) : records.find(row => row.kind === section)
  const pending = counts.pending || 0

  function content() {
    if (section === "ideas") return <IdeasInbox request={request} onCounts={setCounts} />
    if (loading) return <p className="empty-state" role="status">Loading…</p>
    if (isEditor) return record ? <ContentEditor key={record._id || "new"} initial={record} records={records} request={request} onSaved={onSaved} onDeleted={onDeleted} flash={flash} navigate={path => router.replace(path)} /> : <div className="empty-state"><h1>Nothing to edit here</h1><p>This may have been deleted, or the site content hasn’t been set up yet.</p><button className="secondary" onClick={load}>Try again</button></div>
    if (section === "apps") return <>
      <header className="page-heading"><h1>Apps</h1><Link className="button primary" href="/apps/new">Add an app</Link></header>
      {router.query.deleted === "1" && <p className="admin-notice" role="status">App deleted.</p>}
      {apps.length ? <div className="rows">{apps.map(({ _id, draft, published }) => <Row key={_id} href={`/apps/${encodeURIComponent(_id)}`} title={draft.name} text={`${draft.collection === "windows" ? "Windows" : "iPhone"}, ${published ? "on the website" : "not on the website yet"}`} image={<span className="row-icon">{draft.iconImage?.url || draft.iconPath ? <img src={draft.iconImage?.url || draft.iconPath} alt="" /> : <Smartphone aria-hidden="true" />}</span>} />)}</div> : <p className="empty-state">No apps yet. Add your first one.</p>}
    </>
    if (section === "") return <>
      <header className="page-heading"><h1>What do you want to do?</h1></header>
      <div className="rows">
        <Row href="/ideas" title="Review ideas" text={pending ? `${pending} new ${pending === 1 ? "idea" : "ideas"} waiting` : "No new ideas"} />
        <Row href="/apps" title="Edit an app" text={`${apps.length} ${apps.length === 1 ? "app" : "apps"}`} />
        <Row href="/apps/new" title="Add an app" text="iPhone or Windows" />
        <Row href="/home" title="Edit the home page" text="Text and featured apps" />
        <Row href="/portfolio" title="Edit your portfolio" text="About you, skills and projects" />
      </div>
    </>
    return <div className="empty-state"><h1>Page not found</h1><Link className="button secondary" href="/">Back to start</Link></div>
  }

  return <div className="admin-shell"><Head><title>{`${navigation.find(item => item[0] === section)?.[1] || "Admin"} | KefCore Admin`}</title><meta name="robots" content="noindex,nofollow" /></Head>
    <a className="admin-skip" href="#admin-main">Skip to content</a>
    <header className="admin-top">
      <Link href="/" className="admin-brand">KefCore Admin</Link>
      <nav aria-label="Admin navigation">{navigation.map(([href, label]) => <Link key={href} href={`/${href}`} aria-current={section === href ? "page" : undefined}>{label}{href === "ideas" && pending > 0 && ` (${pending})`}</Link>)}</nav>
      <div className="admin-account"><a href={publicSite} target="_blank" rel="noopener noreferrer">View website</a><button onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</button></div>
    </header>
    <main id="admin-main" className="admin-main">
      {error && <div className="admin-error" role="alert">{error} <button onClick={load}>Try again</button></div>}
      {content()}
    </main>
  </div>
}
