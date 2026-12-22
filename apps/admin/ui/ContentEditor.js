import { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { appSchema } from "@/lib/content/schema.mjs"
import { getAppTheme } from "@/lib/app-themes"
import { TextField, StringList, ImageField, Repeater, ObjectFields, ProjectsField, UploadActivity } from "./Fields"

export function newApp() {
  return { kind: "app", draft: appSchema.parse({ slug: "new-app", name: "New app", category: "Everyday life", collection: "app-store", status: "coming-soon", headline: "Your app headline", shortDescription: "Describe what your app helps people do." }), revision: 0, published: null }
}
const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
// Blank lines and untouched rows are dropped on save, so nobody has to tidy them by hand.
const blank = item => typeof item === "string" ? !item.trim() : item && typeof item === "object" && Object.values(item).every(value => value === "" || value === false || Array.isArray(value) && !value.length)
const tidy = value => Array.isArray(value) ? value.map(tidy).filter(item => !blank(item)) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, tidy(item)])) : value

function Section({ title, hint, open = false, children }) {
  return <details className="editor-section" open={open}><summary><span><strong>{title}</strong><small>{hint}</small></span></summary><div className="section-body">{children}</div></details>
}

export default function ContentEditor({ initial, records, request, onSaved, onDeleted, navigate, flash }) {
  const router = useRouter()
  const [record, setRecord] = useState(initial)
  const [draft, setDraft] = useState(initial.draft)
  const [saved, setSaved] = useState(JSON.stringify(initial.draft))
  const [working, setBusy] = useState(false)
  const [uploadCount, setUploadCount] = useState(0)
  const busy = working || uploadCount > 0
  const [error, setError] = useState(flash.current?.error || "")
  const [notice, setNotice] = useState(flash.current?.notice || "")
  useEffect(() => { flash.current = null }, [flash])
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
    setDraft(old => { const next = { ...old, [name]: value }; if (name === "name" && !record._id && old.slug === slugify(old.name)) next.slug = slugify(value); if (value === undefined) delete next[name]; return next })
    setNotice("")
  }
  async function run(work) {
    setBusy(true); setError(""); setNotice("")
    try { await work() } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  function accept(next) { setRecord(next); setDraft(next.draft); setSaved(JSON.stringify(next.draft)); onSaved(next) }
  async function saveDraft() {
    if (record._id && !dirty) return record
    const data = await request("/api/content", { method: "POST", body: { id: record._id, kind: record.kind, draft: tidy(draft), revision: record.revision } })
    accept(data.record)
    return data.record
  }
  function settle(next, message = {}) {
    setError(message.error || ""); setNotice(message.notice || "")
    if (record._id) return
    // A new app moves to its own address once stored, which reopens the editor. Take the message along.
    flash.current = message
    navigate(`/apps/${encodeURIComponent(next._id)}`)
  }
  const save = () => run(async () => { const next = await saveDraft(); settle(next, { notice: "Saved. The website hasn’t changed yet." }) })
  const publish = () => {
    if (!window.confirm("Put these changes on the live website now?")) return
    run(async () => {
      const next = await saveDraft()
      try {
        const data = await request("/api/content/publish", { method: "POST", body: { id: next._id, revision: next.revision, action: "publish" } })
        accept(data.record); settle(next, { notice: "Done. Your changes are on the website." })
      } catch (failure) { settle(next, { error: `Saved, but not published yet.\n${failure.message}` }) }
    })
  }
  const unpublish = () => {
    if (!window.confirm("Take this app off the website? You can put it back later.")) return
    run(async () => { const data = await request("/api/content/publish", { method: "POST", body: { id: record._id, revision: record.revision, action: "unpublish" } }); accept(data.record); setNotice("The app is off the website. Everything you wrote is kept.") })
  }
  function preview() {
    // Opened before saving, because browsers block windows opened after a wait.
    const tab = window.open("", "_blank")
    run(async () => {
      try {
        const next = await saveDraft()
        if (tab) { tab.opener = null; tab.location.replace(`/preview/${encodeURIComponent(next._id)}`) }
        settle(next, tab ? {} : { error: "Your browser blocked the preview. Allow pop-ups for this page and try again." })
      } catch (failure) { tab?.close(); throw failure }
    })
  }
  const deleteDraft = () => {
    if (!window.confirm(`Delete “${record.draft.name}” forever? This can’t be undone.`)) return
    run(async () => { const data = await request("/api/content", { method: "DELETE", body: { id: record._id, revision: record.revision } }); onDeleted(data.deletedId) })
  }
  function fields(keys) { return <div className="field-grid">{keys.map(name => <TextField key={name} name={name} value={draft[name]} disabled={busy || name === "slug" && Boolean(record.lockedSlug)} onChange={value => update(name, value)} />)}</div> }
  function strings(name) { return <StringList name={name} value={draft[name] || []} onChange={value => update(name, value)} disabled={busy} /> }
  function objects(name, template) { return <Repeater name={name} value={draft[name] || []} onChange={value => update(name, value)} template={template} disabled={busy} render={(item, change) => <ObjectFields value={item} onChange={change} disabled={busy} />} /> }
  const isApp = record.kind === "app", windows = draft.collection === "windows"
  const theme = getAppTheme(draft)
  const custom = draft.colors || { background: theme.background, text: theme.color, accent: theme.accent }
  const state = dirty ? "You have unsaved changes" : !record.published ? "Not on the website yet" : JSON.stringify(record.published) === JSON.stringify(record.draft) ? "Up to date on the website" : "Saved, but not on the website yet"

  return <UploadActivity.Provider value={setUploadCount}><div className="content-editor">
    <header className="page-heading"><h1>{isApp ? draft.name || "New app" : record.kind === "home" ? "Home page" : "Portfolio"}</h1></header>
    {isApp && <>
      <Section open title="Basics" hint="Name, link and whether it’s out">{fields(["name", "collection", "category", "status", windows ? "downloadUrl" : "storeUrl", ...(windows ? ["platform", "version"] : [])])}</Section>
      <Section title="Pictures and colour" hint="Icon, screenshots and page colour">
        <ImageField name="iconImage" value={draft.iconImage || (draft.iconPath ? { url: draft.iconPath, alt: "" } : undefined)} disabled={busy} onChange={value => { update("iconImage", value); if (!value) update("iconPath", "") }} />
        <Repeater name="screenshots" value={draft.screenshots} template={{ url: "", alt: "" }} disabled={busy} onChange={value => update("screenshots", value)} render={(item, change) => <ImageField name="Screenshot" value={typeof item === "number" ? { url: `/apps/${draft.slug}-${item}.jpg`, alt: `${draft.name} preview ${item}` } : item.url ? item : undefined} onChange={value => change(value || { url: "", alt: "" })} disabled={busy} />} />
        <TextField name="theme" value={draft.theme} disabled={busy} onChange={value => { update("theme", value); update("colors", value === "custom" ? custom : undefined) }} />
        {draft.theme === "custom" && <div className="color-fields">{[["background", "Background"], ["text", "Text"], ["accent", "Buttons"]].map(([name, label]) => <label key={name}>{label}<input type="color" value={custom[name]} disabled={busy} onChange={event => update("colors", { ...custom, [name]: event.target.value })} /></label>)}</div>}
        <div className="theme-preview" style={{ background: theme.background, color: theme.color }}><strong>{draft.name}</strong><span style={{ background: theme.accent, color: theme.accentInk }}>Button</span></div>
      </Section>
      <Section title="Words" hint="Headline, description and features">{fields(["headline", "shortDescription"])}{strings("features")}{strings("proFeatures")}</Section>
      <Section title="Questions and support" hint="At least one question is needed to publish">{objects("faq", { question: "", answer: "", ordered: false })}{fields(["supportEmail", "responseTime"])}</Section>
      <Section title="More options" hint="You can usually leave these alone">
        {fields(["slug", "order", "releasedAt", "appName", "summary", "productNote", "detailEyebrow", "detailHeading"])}{strings("descriptionParagraphs")}
        {fields(["downloadHeading", "downloadDescription", "supportSubtitle", "supportIntro", "supportAbout", "supportFooter", "developer", "privacyPath", "artworkType"])}
        <ImageField name="heroImage" value={draft.heroImage} disabled={busy} onChange={value => update("heroImage", value)} />
        {objects("productSections", { id: "new-section", eyebrow: "", title: "", text: "", points: [] })}{objects("legalLinks", { label: "", href: "" })}
      </Section>
      {record._id && <div className="danger-zone">{record.published ? <button type="button" className="secondary danger-text" disabled={busy || dirty} onClick={unpublish}>Take off the website</button> : <button type="button" className="secondary danger-text" disabled={busy} onClick={deleteDraft}>Delete this app</button>}</div>}
    </>}
    {record.kind === "home" && <>
      <Section open title="Top of the page" hint="The first thing people see"><p className="field-help">Put the headline on two lines: the first is shown narrow, the last is shown wide.</p>{fields(["headline", "intro", "primaryLabel", "primaryHref", "secondaryLabel", "secondaryHref"])}{strings("trust")}</Section>
      <Section title="Featured apps" hint="Which apps get a big panel">{fields(["featuredTitle", "featuredIntro"])}<Repeater name="featuredSlugs" value={draft.featuredSlugs} template="" disabled={busy} onChange={value => update("featuredSlugs", value)} render={(slug, change) => <label className="admin-field">App<select value={slug} onChange={event => change(event.target.value)}><option value="">Choose an app</option>{records.filter(item => item.kind === "app" && item.draft.collection === "app-store").map(app => <option key={app._id} value={app.draft.slug}>{app.draft.name}{app.published ? "" : " (not on the website)"}</option>)}</select></label>} /></Section>
      <Section title="Rest of the page" hint="Statement, ideas box and support box">{fields(["approachTitle"])}{objects("principles", { title: "", text: "" })}{fields(["ideaTitle", "ideaText", "supportTitle", "supportText"])}</Section>
      <Section title="Search results" hint="What Google shows">{fields(["title", "description"])}</Section>
    </>}
    {record.kind === "portfolio" && <>
      <Section open title="About you" hint="Name, headline and intro">{fields(["name", "headline", "intro", "location", "availability", "languages"])}</Section>
      <Section title="Projects" hint="Your apps are added automatically">{fields(["workIntro"])}{["projects", "webProjects"].map(name => <ProjectsField key={name} name={name} value={draft[name]} disabled={busy} onChange={value => update(name, value)} />)}</Section>
      <Section title="Skills" hint="What you do and the tools you use">{fields(["aboutTitle"])}{objects("crafts", { title: "", text: "" })}{objects("stack", { label: "", tools: [] })}</Section>
      <Section title="Contact" hint="Email and GitHub">{fields(["contactTitle", "email", "githubUrl"])}</Section>
      <Section title="More options" hint="Search results and small details">{fields(["title", "description", "role", "initials"])}</Section>
    </>}
    <div className="save-bar">
      {error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
      <div><span className="save-state">{uploadCount ? "Uploading image…" : working ? "Working…" : state}</span><button type="button" className="secondary" disabled={busy} onClick={preview}>Preview</button><button type="button" className="secondary" disabled={busy || !dirty && Boolean(record._id)} onClick={save}>Save for later</button><button type="button" className="primary" disabled={busy} onClick={publish}>Publish</button></div>
    </div>
  </div></UploadActivity.Provider>
}
