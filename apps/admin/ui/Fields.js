import { createContext, useContext, useId, useState } from "react"
import { upload } from "@vercel/blob/client"
export const UploadActivity = createContext(() => {})

const labels = {
  name: "Name", appName: "Full name in the App Store", slug: "Web address", collection: "Made for", category: "Category", status: "Is it out yet?", releasedAt: "Release date", platform: "Works on", version: "Version", storeUrl: "App Store link", downloadUrl: "Download link", order: "Position in the list (0 is first)",
  headline: "Headline", summary: "One-line summary", shortDescription: "Description", productNote: "Small note under the buttons", detailEyebrow: "Small label above the extra section", detailHeading: "Extra section heading", downloadHeading: "Bottom section heading", downloadDescription: "Bottom section text",
  supportEmail: "Support email", developer: "Developer name", responseTime: "How fast you reply", supportSubtitle: "Support page subtitle", supportIntro: "Support page intro", supportAbout: "About the app", supportFooter: "Closing message", privacyPath: "Privacy page link",
  iconImage: "App icon", heroImage: "Main image (optional)", screenshots: "Screenshots", Screenshot: "Image", theme: "Colour", artworkType: "Artwork style", features: "Features", proFeatures: "Pro features", descriptionParagraphs: "Extra paragraphs", productSections: "Extra sections",
  faq: "Questions and answers", ordered: "Show the answer as numbered steps", legalLinks: "Legal links", featuredSlugs: "Featured apps", trust: "Short selling points", principles: "Principles",
  title: "Title", description: "Description", eyebrow: "Small label above the title", intro: "Intro text", primaryLabel: "Main button text", primaryHref: "Main button link", secondaryLabel: "Second button text", secondaryHref: "Second button link", featuredTitle: "Featured apps heading", featuredIntro: "Featured apps text", approachTitle: "Big statement", ideaTitle: "Ideas box heading", ideaText: "Ideas box text", supportTitle: "Support box heading", supportText: "Support box text",
  workIntro: "Text beside your work", aboutTitle: "About heading", githubUrl: "GitHub link", contactTitle: "Contact heading", stack: "Skills", crafts: "What you do", projects: "Projects", webProjects: "Website experiments",
  id: "Short id (lowercase, no spaces)", points: "Bullet points", tools: "Tools", href: "Link", alt: "Describe the image", url: "Image link", text: "Text", type: "Type",
}
export const labelFor = key => labels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, value => value.toUpperCase())
const itemNames = { faq: "question", screenshots: "screenshot", productSections: "section", legalLinks: "link", featuredSlugs: "app", principles: "principle", stack: "skill group", crafts: "item", projects: "project", webProjects: "website" }

const choices = { collection: ["app-store", "windows"], status: ["coming-soon", "released"], theme: ["forest", "blue", "sage", "pause", "cull", "custom"], artworkType: ["standard", "kefcull"] }
const choiceNames = { "app-store": "iPhone", windows: "Windows", "coming-soon": "Not yet, coming soon", released: "Yes, it’s out", forest: "Violet", blue: "Mint", sage: "Pink", pause: "Blue", cull: "Soft green", custom: "Pick my own", standard: "Screenshots", kefcull: "Icon only" }
const choiceLabel = value => choiceNames[value] || labelFor(value)
const longText = /description|intro|text|answer|headline|paragraph|subtitle|about|footer|summary|note/i
export function TextField({ name, value, onChange, disabled }) {
  const id = useId()
  if (typeof value === "boolean") return <label className="check-field" htmlFor={id}><input id={id} type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} disabled={disabled} />{labelFor(name)}</label>
  return <label className="admin-field" htmlFor={id}>{labelFor(name)}{choices[name] ? <select id={id} value={value} onChange={event => onChange(event.target.value)} disabled={disabled}>{choices[name].map(item => <option key={item} value={item}>{choiceLabel(item)}</option>)}</select> : longText.test(name) ? <textarea id={id} rows={3} value={value ?? ""} onChange={event => onChange(event.target.value)} disabled={disabled} /> : <input id={id} type={typeof value === "number" ? "number" : name === "releasedAt" ? "date" : name === "email" || name === "supportEmail" ? "email" : "text"} min={typeof value === "number" ? 0 : undefined} value={value ?? ""} onChange={event => onChange(typeof value === "number" ? Number(event.target.value) : event.target.value)} disabled={disabled} />}</label>
}

export function StringList({ name, value = [], onChange, disabled }) {
  const id = useId()
  // Keep the text as entered while typing; trimming happens on the server.
  return <label className="admin-field" htmlFor={id}>{labelFor(name)}<textarea id={id} rows={Math.min(8, Math.max(3, value.length + 1))} value={value.join("\n")} onChange={event => onChange(event.target.value.split("\n"))} disabled={disabled} /><small className="field-help">One per line.</small></label>
}

export function ImageField({ name, value, onChange, disabled }) {
  const setUploadCount = useContext(UploadActivity)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const id = useId()
  async function select(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setError("")
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) { setError("Choose a JPG, PNG or WebP image under 10 MB."); return }
    setBusy(true)
    setUploadCount(count => count + 1)
    try {
      const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type]
      const result = await upload(`media/${crypto.randomUUID()}.${extension}`, file, { access: "public", handleUploadUrl: "/api/media" })
      onChange({ url: result.url, alt: value?.alt || "" })
    } catch { setError("The upload failed. Please try again.") } finally { setBusy(false); setUploadCount(count => Math.max(0, count - 1)); event.target.value = "" }
  }
  return <div className="media-field"><div className="media-thumbnail">{value?.url ? <img src={value.url} alt={value.alt || "Selected artwork"} /> : <span>No image</span>}</div><div><label htmlFor={id}>{labelFor(name)}<input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || disabled} onChange={select} /></label><small className="field-help">{busy ? "Uploading…" : "JPG, PNG or WebP, up to 10 MB. Anyone with the link can see uploads."}</small>{value && <><TextField name="alt" value={value.alt} onChange={alt => onChange({ ...value, alt })} disabled={disabled || busy} /><button type="button" className="quiet danger-text" disabled={disabled || busy} onClick={() => onChange(undefined)}>Remove image</button></>}{error && <p role="alert" className="admin-error">{error}</p>}</div></div>
}

export function Repeater({ name, value = [], onChange, template, render, disabled }) {
  const [opened, setOpened] = useState(null)
  const noun = itemNames[name] || "item"
  function move(index, direction) { const items = [...value]; [items[index], items[index + direction]] = [items[index + direction], items[index]]; setOpened(null); onChange(items) }
  function remove(index) { setOpened(null); onChange(value.filter((_, i) => i !== index)) }
  return <div className="repeater"><h3>{labelFor(name)}</h3>{value.map((item, index) => {
    const title = (typeof item === "string" ? item : item?.title || item?.question || item?.label || item?.alt) || `${noun[0].toUpperCase()}${noun.slice(1)} ${index + 1}`
    const open = opened === index
    return <div key={index} className="repeat-item">
      <button type="button" className="repeat-toggle" aria-expanded={open} onClick={() => setOpened(open ? null : index)}><span>{title}</span><span>{open ? "Close" : "Edit"}</span></button>
      {open && <fieldset disabled={disabled} aria-label={title}>{render(item, next => onChange(value.map((old, i) => i === index ? next : old)), index)}<div className="actions"><button type="button" className="secondary" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button><button type="button" className="secondary" disabled={index === value.length - 1} onClick={() => move(index, 1)}>Move down</button><button type="button" className="quiet danger-text" onClick={() => remove(index)}>Remove</button></div></fieldset>}
    </div>
  })}<button type="button" className="secondary" disabled={disabled} onClick={() => { onChange([...value, structuredClone(template)]); setOpened(value.length) }}>Add {noun}</button></div>
}

export function ObjectFields({ value, onChange, disabled }) {
  return <div className="field-grid">{Object.entries(value).map(([key, item]) => Array.isArray(item) ? <StringList key={key} name={key} value={item} disabled={disabled} onChange={next => onChange({ ...value, [key]: next })} /> : <TextField key={key} name={key} value={item} disabled={disabled} onChange={next => onChange({ ...value, [key]: next })} />)}</div>
}

export function ProjectsField({ name, value, onChange, disabled }) {
  return <Repeater name={name} value={value} onChange={onChange} disabled={disabled} template={{ title: "", description: "", href: "", type: "" }} render={(project, update) => <><ObjectFields value={Object.fromEntries(Object.entries(project).filter(([key]) => key !== "image"))} onChange={fields => update({ ...project, ...fields })} disabled={disabled} /><ImageField name="Project image" value={project.image} onChange={image => { const next = { ...project, image }; if (!image) delete next.image; update(next) }} disabled={disabled} /></>} />
}
