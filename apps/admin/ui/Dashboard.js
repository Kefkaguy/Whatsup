import Head from "next/head"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/router"
import { signOut } from "next-auth/react"
import { LayoutDashboard, Lightbulb, Smartphone, PanelsTopLeft, UserRound, ArrowUpRight, Plus, LogOut } from "lucide-react"
import ContentEditor, { newApp } from "./ContentEditor"
import IdeasInbox from "./IdeasInbox"

const navigation = [["", "Overview", LayoutDashboard], ["ideas", "Ideas", Lightbulb], ["apps", "Apps", Smartphone], ["home", "Homepage", PanelsTopLeft], ["portfolio", "Portfolio", UserRound]]
export default function Dashboard() {
  const router = useRouter()
  const parts = router.query.section || []
  const section = parts[0] || ""
  const [records, setRecords] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const request = useCallback(async (url, options = {}) => {
    const response = await fetch(url, { ...options, headers: options.body ? { "Content-Type": "application/json" } : undefined, body: options.body ? JSON.stringify(options.body) : undefined })
    if (response.status === 401) { window.location.assign("/login"); throw new Error("Your session expired. Sign in again.") }
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || "The request failed. Please try again.")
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
  function navigate(path, reload = false) { if (reload) router.reload(); else router.replace(path) }
  const apps = records.filter(record => record.kind === "app").sort((a, b) => a.draft.order - b.draft.order || a.draft.name.localeCompare(b.draft.name))
  const isEditor = section === "apps" && parts[1] || ["home", "portfolio"].includes(section)
  const record = section === "apps" ? parts[1] === "new" ? newApp() : records.find(row => row._id === parts[1]) : records.find(row => row.kind === section)
  const publicSite = "https://www.kefcore.com"
  return <div className="admin-shell"><Head><title>{navigation.find(item => item[0] === section)?.[1] || "Workspace"} | KefCore Admin</title><meta name="robots" content="noindex,nofollow" /></Head><a className="admin-skip" href="#admin-main">Skip to workspace</a><aside className="admin-sidebar"><Link className="admin-brand" href="/"><span>K</span>KefCore<small>Studio</small></Link><nav aria-label="Admin navigation">{navigation.map(([href, label, Icon]) => <Link key={href} href={`/${href}`} aria-current={section === href ? "page" : undefined}><Icon size={19} aria-hidden="true" />{label}{href === "ideas" && Boolean(counts.pending) && <span className="nav-count">{counts.pending}</span>}</Link>)}</nav><div className="sidebar-bottom"><a href={publicSite} target="_blank" rel="noopener noreferrer">View website <ArrowUpRight size={16} /></a><button onClick={() => signOut({ callbackUrl: "/login" })}><LogOut size={17} />Sign out</button><small>Made with care. Managed here.</small></div></aside><main id="admin-main" className="admin-main">
    {error && <div className="admin-error" role="alert">{error} <button onClick={load}>Retry</button></div>}
    {section === "apps" && !parts[1] && router.query.deleted === "1" && <p className="admin-notice" role="status">App draft permanently deleted.</p>}
    {section === "ideas" ? <IdeasInbox request={request} /> : loading ? <p className="empty-state" role="status">Opening your workspace…</p> : isEditor ? record ? <ContentEditor key={record._id || "new"} initial={record} records={records} request={request} onSaved={onSaved} onDeleted={onDeleted} navigate={navigate} /> : <div className="empty-state"><h1>Content isn’t ready yet.</h1><p>Initialize the site content using the setup guide, then refresh this page.</p><button className="secondary" onClick={load}>Refresh</button></div> : section === "apps" ? <><header className="page-heading"><div><p>Your collection</p><h1>Apps</h1><p>Give every little thing you make a place to live.</p></div><Link className="button primary" href="/apps/new"><Plus size={18} />Add app</Link></header><label className="search-field"><span>Search apps</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or platform" /></label><div className="app-table">{apps.filter(row => `${row.draft.name} ${row.draft.collection}`.toLowerCase().includes(query.toLowerCase())).map(row => <Link href={`/apps/${encodeURIComponent(row._id)}`} className="app-table-row" key={row._id}><div className="app-table-icon">{row.draft.iconImage?.url || row.draft.iconPath ? <img src={row.draft.iconImage?.url || row.draft.iconPath} alt="" /> : <Smartphone aria-hidden="true" />}</div><div><strong>{row.draft.name}</strong><small>/{row.draft.slug} · {row.draft.collection === "windows" ? "Windows" : "iPhone"}</small></div><span className={`status-pill ${row.published ? "is-live" : ""}`}>{row.published ? "Published" : "Draft"}</span><span className="row-date">{row.updatedAt?.slice(0, 10)}</span><ArrowUpRight size={18} /></Link>)}</div>{!apps.length && <div className="empty-state"><h2>Your next app starts here.</h2><p>Initialize existing content first, or create a new app draft.</p></div>}</> : section === "" ? <><header className="page-heading"><div><p>KefCore owner workspace</p><h1>Make room for<br />what’s next.</h1><p>Your ideas, your apps, your little corner of the web.</p></div><Link href="/apps/new" className="button primary"><Plus size={18} />Add an app</Link></header><section className="overview-inbox"><div><Lightbulb size={30} /><h2>{counts.pending || 0} ideas waiting<br />for a closer look.</h2><p>Review what people would love you to build.</p><Link href="/ideas" className="button primary">Open ideas inbox</Link></div><div className="overview-note"><span>From thought to thing.</span><p>Every useful app starts with someone noticing a little friction.</p></div></section><section className="overview-links"><Link href="/apps"><Smartphone /><strong>{apps.length} apps</strong><span>Manage your collection</span><ArrowUpRight size={20} /></Link><Link href="/home"><PanelsTopLeft /><strong>Homepage</strong><span>Set the tone for your studio</span><ArrowUpRight size={20} /></Link><Link href="/portfolio"><UserRound /><strong>Portfolio</strong><span>Keep your work up to date</span><ArrowUpRight size={20} /></Link></section><section className="recent-content"><h2>Recently edited</h2>{[...records].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, 5).map(row => <Link href={row.kind === "app" ? `/apps/${encodeURIComponent(row._id)}` : `/${row.kind}`} key={row._id}><strong>{row.draft.name || (row.kind === "home" ? "Homepage" : "Portfolio")}</strong><span>{row.updatedAt?.slice(0, 10)}</span><ArrowUpRight size={17} /></Link>)}{!records.length && <p>Initialize site content to bring your existing apps and pages into this workspace.</p>}</section></> : <div className="empty-state"><h1>Page not found</h1><Link href="/">Back to overview</Link></div>}
  </main></div>
}
