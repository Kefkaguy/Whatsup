import { useEffect, useState } from "react"

export default function IdeasInbox({ request }) {
  const [status, setStatus] = useState("pending")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError(""); setSelected(null)
    const timer = setTimeout(async () => {
      try { const next = await request(`/api/ideas?status=${status}&page=${page}&search=${encodeURIComponent(search)}`, { signal: controller.signal }); setData(next) }
      catch (failure) { if (failure.name !== "AbortError") setError(failure.message) }
      finally { if (!controller.signal.aborted) setLoading(false) }
    }, 200)
    return () => { clearTimeout(timer); controller.abort() }
  }, [status, page, search, refresh, request])
  async function decide(decision) {
    if (decision === "delete" && !window.confirm("Permanently delete this idea? This cannot be undone.")) return
    setBusy(true); setError(""); setNotice("")
    try {
      await request("/api/ideas", { method: decision === "delete" ? "DELETE" : "PATCH", body: { id: selected.id, status: decision } })
      setSelected(null); setNotice(decision === "delete" ? "Idea permanently deleted." : "Review saved."); setRefresh(value => value + 1)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  return <><header className="page-heading"><div><p>Community</p><h1>Ideas inbox</h1><p>Small suggestions. The start of something useful.</p></div><button className="secondary" disabled={loading || busy} onClick={() => setRefresh(value => value + 1)}>Refresh</button></header><div className="inbox-toolbar"><div className="segmented" aria-label="Idea status">{["pending", "approved", "rejected"].map(value => <button key={value} disabled={busy} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); setNotice("") }}>{value[0].toUpperCase() + value.slice(1)} <span>{data?.counts[value] || 0}</span></button>)}</div><label className="search-field"><span>Search ideas</span><input type="search" placeholder="Title, description, or author" value={search} disabled={busy} onChange={event => { setSearch(event.target.value); setPage(1) }} /></label></div>{error && <div className="admin-error" role="alert">{error} <button onClick={() => setRefresh(value => value + 1)}>Retry</button></div>}{notice && <p className="admin-notice" role="status">{notice}</p>}<div className="inbox-layout"><section className="inbox-list" aria-label="Submissions">{loading ? <p className="empty-state" role="status">Loading submissions…</p> : !error && !data?.ideas.length ? <div className="empty-state"><h2>{search ? "No matching ideas" : `No ${status} ideas`}</h2><p>{search ? "Try a different search." : "New submissions will appear here, ready for your review."}</p></div> : data?.ideas.map(idea => <button key={idea.id} className={`idea-row ${selected?.id === idea.id ? "selected" : ""}`} disabled={busy} onClick={() => setSelected(idea)}><span className="status-dot" /><span><small>{idea.category}</small><strong>{idea.title}</strong><span>{idea.description.slice(0, 110)}{idea.description.length > 110 ? "…" : ""}</span><small>{idea.author || "Anonymous"} · {idea.createdAt.slice(0, 10)}</small></span></button>)}<div className="pagination"><button className="quiet" disabled={page === 1 || loading || busy} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {data?.pages || 1}</span><button className="quiet" disabled={page >= (data?.pages || 1) || loading || busy} onClick={() => setPage(page + 1)}>Next</button></div></section><aside className="idea-detail" aria-label="Idea details">{selected ? <><span className="status-pill">{selected.category}</span><h2>{selected.title}</h2><p className="idea-description">{selected.description}</p><dl><div><dt>Submitted by</dt><dd>{selected.author || "Anonymous"}</dd></div><div><dt>Received</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div><div><dt>Status</dt><dd>{status}</dd></div></dl><div className="detail-actions">{status !== "approved" && <button className="primary" disabled={busy} onClick={() => decide("approved")}>Publish idea</button>}{status !== "rejected" && <button className="secondary" disabled={busy} onClick={() => decide("rejected")}>{status === "approved" ? "Unpublish idea" : "Reject idea"}</button>}{status !== "pending" && <button className="secondary" disabled={busy} onClick={() => decide("pending")}>Return to pending</button>}<button className="quiet danger-text" disabled={busy} onClick={() => decide("delete")}>Delete permanently</button></div></> : <div className="detail-placeholder"><span>↖</span><h2>Room for a closer look.</h2><p>Select an idea to read it and decide what comes next.</p></div>}</aside></div></>
}
