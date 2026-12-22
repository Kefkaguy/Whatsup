import { useEffect, useState } from "react"

const tabs = [["pending", "New"], ["approved", "On the website"], ["rejected", "Rejected"]]
const done = { approved: "Idea is now on the website.", rejected: "Idea rejected.", pending: "Idea moved back to New.", delete: "Idea deleted." }

export default function IdeasInbox({ request, onCounts }) {
  const [status, setStatus] = useState("pending")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError("")
    const timer = setTimeout(async () => {
      try { const next = await request(`/api/ideas?status=${status}&page=${page}&search=${encodeURIComponent(search)}`, { signal: controller.signal }); setData(next); onCounts(next.counts) }
      catch (failure) { if (failure.name !== "AbortError") setError(failure.message) }
      finally { if (!controller.signal.aborted) setLoading(false) }
    }, 200)
    return () => { clearTimeout(timer); controller.abort() }
  }, [status, page, search, refresh, request, onCounts])
  async function decide(id, decision) {
    if (decision === "delete" && !window.confirm("Delete this idea forever? This can’t be undone.")) return
    setBusy(true); setError(""); setNotice("")
    try {
      await request("/api/ideas", { method: decision === "delete" ? "DELETE" : "PATCH", body: { id, status: decision } })
      setNotice(done[decision])
      if (data.ideas.length === 1 && page > 1) setPage(page - 1)
      else setRefresh(value => value + 1)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  const locked = busy || loading
  return <>
    <header className="page-heading"><h1>Ideas</h1></header>
    <div className="toolbar">
      <div className="tabs" role="group" aria-label="Show ideas">{tabs.map(([value, label]) => <button key={value} disabled={busy} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); setNotice("") }}>{label} ({data?.counts[value] || 0})</button>)}</div>
      <input className="search" type="search" aria-label="Search ideas" placeholder="Search ideas" value={search} disabled={busy} onChange={event => { setSearch(event.target.value); setPage(1) }} />
    </div>
    {error && <div className="admin-error" role="alert">{error} <button onClick={() => setRefresh(value => value + 1)}>Try again</button></div>}
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {!data && loading ? <p className="empty-state" role="status">Loading…</p> : !error && !data?.ideas.length ? <p className="empty-state">{search ? "No ideas match your search." : status === "pending" ? "No new ideas right now." : "Nothing here yet."}</p> : <ul className="idea-list" aria-busy={loading}>{data?.ideas.map(idea => <li key={idea.id} className="card">
      <h2>{idea.title}</h2>
      <p className="meta">{idea.author || "Anonymous"}, {new Date(idea.createdAt).toLocaleDateString()}, {idea.category}</p>
      <p className="idea-text">{idea.description}</p>
      <div className="actions">
        {status !== "approved" && <button className="primary" disabled={locked} onClick={() => decide(idea.id, "approved")}>Put on website</button>}
        {status !== "rejected" && <button className="secondary" disabled={locked} onClick={() => decide(idea.id, "rejected")}>{status === "approved" ? "Take off website" : "Reject"}</button>}
        {status !== "pending" && <button className="secondary" disabled={locked} onClick={() => decide(idea.id, "pending")}>Move back to New</button>}
        <button className="quiet danger-text" disabled={locked} onClick={() => decide(idea.id, "delete")}>Delete</button>
      </div>
    </li>)}</ul>}
    {data?.pages > 1 && <div className="pagination"><button className="secondary" disabled={page === 1 || locked} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {data.pages}</span><button className="secondary" disabled={page >= data.pages || locked} onClick={() => setPage(page + 1)}>Next</button></div>}
  </>
}
