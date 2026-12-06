import { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { appSchema } from "@/lib/content/schema.mjs"
import { TextField, StringList, ImageField, Repeater, ObjectFields, ProjectsField, UploadActivity } from "./Fields"

export function newApp() {
  return { kind: "app", draft: appSchema.parse({ slug: "new-app", name: "New app", category: "Everyday life", collection: "app-store", status: "coming-soon", headline: "Your app headline", shortDescription: "Describe what your app helps people do." }), revision: 0, published: null }
}
const appGroups = [
  ["App details", ["name", "appName", "slug", "collection", "category", "status", "releasedAt", "platform", "version", "storeUrl", "downloadUrl", "order"]],
  ["Product page", ["headline", "summary", "shortDescription", "productNote", "detailEyebrow", "detailHeading", "downloadHeading", "downloadDescription"]],
  ["Support", ["supportEmail", "developer", "responseTime", "supportSubtitle", "supportIntro", "supportAbout", "supportFooter", "privacyPath"]],
]
const homeGroups = [["Page information", ["title", "description"]], ["Introduction", ["eyebrow", "headline", "intro", "primaryLabel", "primaryHref", "secondaryLabel", "secondaryHref"]], ["Featured section", ["featuredTitle", "featuredIntro"]], ["Other sections", ["approachTitle", "ideaTitle", "ideaText", "supportTitle", "supportText"]]]
const profileGroups = [["Profile", ["name", "initials", "availability", "role", "location"]], ["Page information", ["title", "description"]], ["Introduction and contact", ["headline", "intro", "workIntro", "aboutTitle", "languages", "email", "githubUrl", "contactTitle"]]]
const presets = { forest: { background: "#1b5e3f", text: "#ffffff", accent: "#c6f24e" }, blue: { background: "#316130", text: "#ffffff", accent: "#c6f24e" }, sage: { background: "#d6e5cf", text: "#14171a", accent: "#1b5e3f" }, pause: { background: "#ffd66b", text: "#14171a", accent: "#1b5e3f" }, cull: { background: "#1b2a24", text: "#ffffff", accent: "#c6f24e" } }

export default function ContentEditor({ initial, records, request, onSaved, onDeleted, navigate }) {
  const router = useRouter()
  const [record, setRecord] = useState(initial)
  const [draft, setDraft] = useState(initial.draft)
  const [saved, setSaved] = useState(JSON.stringify(initial.draft))
  const [working, setBusy] = useState(false)
  const [uploadCount, setUploadCount] = useState(0)
  const busy = working || uploadCount > 0
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const dirty = JSON.stringify(draft) !== saved || uploadCount > 0
  useEffect(() => {
    function beforeUnload(event) { if (dirty) { event.preventDefault(); event.returnValue = "" } }
    function anchorClick(event) {
      const link = event.target.closest("a[href]")
      if (dirty && link && !link.hasAttribute("download") && !window.confirm("Leave without saving your changes?")) { event.preventDefault(); event.stopPropagation() }
    }
    window.addEventListener("beforeunload", beforeUnload)
    document.addEventListener("click", anchorClick, true)
    router.beforePopState(() => !dirty || window.confirm("Leave without saving your changes?"))
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", anchorClick, true); router.beforePopState(() => true) }
  }, [dirty, router])
  function update(name, value) {
    setDraft(old => { const next = { ...old, [name]: value }; if (value === undefined) delete next[name]; return next })
    setNotice("")
  }
  async function save() {
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await request("/api/content", { method: "POST", body: { id: record._id, kind: record.kind, draft, revision: record.revision } })
      setRecord(data.record); setDraft(data.record.draft); setSaved(JSON.stringify(data.record.draft)); onSaved(data.record); setNotice("Draft saved. Your live site is unchanged.")
      if (!record._id) navigate(`/apps/${encodeURIComponent(data.record._id)}`)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  async function deleteDraft() {
    if (!window.confirm(`Permanently delete the app draft “${record.draft.name}”? Unsaved changes will also be discarded. This cannot be undone.`)) return
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await request("/api/content", { method: "DELETE", body: { id: record._id, revision: record.revision } })
      onDeleted(data.deletedId)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  async function publish(action) {
    if (!window.confirm(action === "publish" ? "Publish this saved draft to the live website?" : "Remove this app from the live website? Its draft will be kept.")) return
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await request("/api/content/publish", { method: "POST", body: { id: record._id, revision: record.revision, action } })
      setRecord(data.record); onSaved(data.record); setNotice(action === "publish" ? "Published. Your changes are live." : "App unpublished. Its draft is kept.")
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  const groups = record.kind === "app" ? appGroups : record.kind === "home" ? homeGroups : profileGroups
  function fields(keys) { return <div className="field-grid">{keys.map(name => <TextField key={name} name={name} value={draft[name]} disabled={busy || name === "slug" && Boolean(record.lockedSlug)} onChange={value => update(name, value)} />)}</div> }
  function strings(name) { return <StringList name={name} value={draft[name] || []} onChange={value => update(name, value)} disabled={busy} /> }
  function objects(name, template) { return <Repeater name={name} value={draft[name] || []} onChange={value => update(name, value)} template={template} disabled={busy} render={(item, change) => <ObjectFields value={item} onChange={change} disabled={busy} />} /> }
  return <UploadActivity.Provider value={setUploadCount}><div className="content-editor"><header className="page-heading"><div><p>{record.kind === "app" ? "App editor" : "Site content"}</p><h1>{record.kind === "app" ? draft.name || "New app" : record.kind === "home" ? "Homepage" : "Portfolio"}</h1><span className="status-pill">{dirty ? "Unsaved changes" : record.published ? "Published · Draft ready to edit" : "Draft"}</span></div><div className="editor-actions"><button className="secondary" disabled={busy || !record._id} onClick={() => { if (!dirty || window.confirm("Discard your unsaved changes and reload?")) navigate(window.location.pathname, true) }}>Reload</button>{record._id && <a className={`button secondary ${dirty ? "disabled-link" : ""}`} href={`/preview/${encodeURIComponent(record._id)}`} target="_blank" rel="noopener noreferrer" aria-disabled={dirty} onClick={event => { if (dirty) event.preventDefault() }}>Preview</a>}<button className="secondary" disabled={busy} onClick={save}>{busy ? "Working…" : "Save draft"}</button><button className="primary" disabled={busy || dirty || !record._id} onClick={() => publish("publish")}>Publish</button></div></header>
    {dirty && <p className="field-help">Save your draft before previewing or publishing.</p>}{error && <div className="admin-error" role="alert">{error}</div>}{notice && <div className="admin-notice" role="status">{notice}</div>}
    {record.kind === "app" && record._id && !record.published && <div className="draft-deletion"><button type="button" className="danger" disabled={busy} onClick={deleteDraft}>Delete draft</button><p className="field-help">Permanently removes this unpublished app. Uploaded images are kept.</p></div>}
    {groups.map(([title, keys]) => <section className="editor-section" key={title}><h2>{title}</h2>{fields(keys)}</section>)}
    {record.kind === "app" && <>
      <section className="editor-section"><h2>Theme and artwork</h2><div className="theme-row"><TextField name="theme" value={draft.theme} disabled={busy} onChange={theme => { update("theme", theme); update("colors", theme === "custom" ? draft.colors || presets.sage : undefined) }} /><TextField name="artworkType" value={draft.artworkType} disabled={busy} onChange={value => update("artworkType", value)} /></div>{draft.theme === "custom" && <div className="color-fields">{["background", "text", "accent"].map(name => <label key={name}>{name}<input type="color" value={(draft.colors || presets.sage)[name]} disabled={busy} onChange={event => update("colors", { ...(draft.colors || presets.sage), [name]: event.target.value })} /></label>)}</div>}<div className="theme-preview" style={{ background: (draft.colors || presets[draft.theme] || presets.sage).background, color: (draft.colors || presets[draft.theme] || presets.sage).text }}><strong>{draft.name}</strong><p>{draft.headline}</p><span style={{ background: (draft.colors || presets[draft.theme] || presets.sage).accent, color: "#14171a", padding: "6px 12px", borderRadius: 20 }}>Theme preview</span></div><ImageField name="iconImage" value={draft.iconImage || (draft.iconPath ? { url: draft.iconPath, alt: "" } : undefined)} disabled={busy} onChange={value => { update("iconImage", value); if (!value) update("iconPath", "") }} /><ImageField name="heroImage" value={draft.heroImage} disabled={busy} onChange={value => update("heroImage", value)} /><Repeater name="screenshots" value={draft.screenshots} template={{ url: "", alt: "" }} disabled={busy} onChange={value => update("screenshots", value)} render={(item, change) => <ImageField name="Screenshot" value={typeof item === "number" ? { url: `/apps/${draft.slug}-${item}.jpg`, alt: `${draft.name} preview ${item}` } : item.url ? item : undefined} onChange={value => change(value || { url: "", alt: "" })} disabled={busy} />} /></section>
      <section className="editor-section"><h2>Features and details</h2>{strings("features")}{strings("proFeatures")}{strings("descriptionParagraphs")}{objects("productSections", { id: "new-section", eyebrow: "", title: "", text: "", points: [] })}</section>
      <section className="editor-section"><h2>Questions and legal links</h2>{objects("faq", { question: "", answer: "", ordered: false })}{objects("legalLinks", { label: "", href: "" })}</section>
      {record.published && <section className="editor-section"><h2>Visibility</h2><p>Unpublishing removes this app from public listings, its product page, and support pages. Its draft and images are kept.</p><button className="danger" disabled={busy || dirty} onClick={() => publish("unpublish")}>Unpublish app</button></section>}
    </>}
    {record.kind === "home" && <><section className="editor-section"><h2>Featured apps and trust statements</h2><p className="field-help">Only published iPhone apps appear on the live homepage.</p><Repeater name="featuredSlugs" value={draft.featuredSlugs} template="" disabled={busy} onChange={value => update("featuredSlugs", value)} render={(slug, change) => <label>App<select value={slug} onChange={event => change(event.target.value)}><option value="">Choose an app</option>{records.filter(item => item.kind === "app" && item.draft.collection === "app-store").map(app => <option key={app._id} value={app.draft.slug}>{app.draft.name}{app.published ? "" : " (unpublished)"}</option>)}</select></label>} />{strings("trust")}</section><section className="editor-section"><h2>Principles</h2>{objects("principles", { title: "", text: "" })}</section></>}
    {record.kind === "portfolio" && <><section className="editor-section"><h2>Skills and crafts</h2>{objects("stack", { label: "", tools: [] })}{objects("crafts", { title: "", text: "" })}</section><section className="editor-section"><h2>Projects</h2><p className="field-help">Published apps appear automatically above these projects.</p>{["projects", "webProjects"].map(name => <ProjectsField key={name} name={name} value={draft[name]} disabled={busy} onChange={value => update(name, value)} />)}</section></>}
  </div></UploadActivity.Provider>
}
