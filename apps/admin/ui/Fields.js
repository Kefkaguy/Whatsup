import { createContext, useContext, useId, useState } from "react"
import { upload } from "@vercel/blob/client"
export const UploadActivity = createContext(() => {})

export const labelFor = key => ({ appName: "Full app name", slug: "Page address", order: "Display order", storeUrl: "App Store URL", downloadUrl: "Windows download URL", iconImage: "App icon", heroImage: "Hero image", faq: "Frequently asked questions", featuredSlugs: "Featured apps", privacyPath: "Privacy page URL", iconPath: "Existing icon path", releasedAt: "Release date", href: "Link", alt: "Image description", url: "Image URL" }[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, value => value.toUpperCase()))

const choices = { collection: ["app-store", "windows"], status: ["coming-soon", "released"], theme: ["forest", "blue", "sage", "pause", "cull", "custom"], artworkType: ["standard", "kefcull"] }
const choiceLabel = value => ({ "app-store": "iPhone / App Store", "coming-soon": "Coming soon", kefcull: "KefCull desktop artwork" }[value] || labelFor(value))
const longText = /description|intro|text|answer|headline|paragraph|subtitle|about|footer|summary|note/i
export function TextField({ name, value, onChange, disabled }) {
  const id = useId()
  if (typeof value === "boolean") return <label className="check-field" htmlFor={id}><input id={id} type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} disabled={disabled} />{labelFor(name)}</label>
  return <label className="admin-field" htmlFor={id}>{labelFor(name)}{choices[name] ? <select id={id} value={value} onChange={event => onChange(event.target.value)} disabled={disabled}>{choices[name].map(item => <option key={item} value={item}>{choiceLabel(item)}</option>)}</select> : longText.test(name) ? <textarea id={id} rows={3} value={value ?? ""} onChange={event => onChange(event.target.value)} disabled={disabled} /> : <input id={id} type={typeof value === "number" ? "number" : name === "releasedAt" ? "date" : name === "email" || name === "supportEmail" ? "email" : "text"} min={typeof value === "number" ? 0 : undefined} value={value ?? ""} onChange={event => onChange(typeof value === "number" ? Number(event.target.value) : event.target.value)} disabled={disabled} />}</label>
}

export function StringList({ name, value = [], onChange, disabled }) {
  const id = useId()
  // Keep the text as entered while typing; trimming happens on the server.
  return <label className="admin-field" htmlFor={id}>{labelFor(name)}<textarea id={id} rows={Math.min(8, Math.max(3, value.length + 1))} value={value.join("\n")} onChange={event => onChange(event.target.value.split("\n"))} disabled={disabled} /><small className="field-help">One item per line. Remove empty lines before saving.</small></label>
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
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) { setError("Choose a JPEG, PNG, or WebP image up to 10 MB."); return }
    setBusy(true)
    setUploadCount(count => count + 1)
    try {
      const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type]
      const result = await upload(`media/${crypto.randomUUID()}.${extension}`, file, { access: "public", handleUploadUrl: "/api/media" })
      onChange({ url: result.url, alt: value?.alt || "" })
    } catch { setError("Upload failed. Check image storage configuration and try again.") } finally { setBusy(false); setUploadCount(count => Math.max(0, count - 1)); event.target.value = "" }
  }
  return <div className="media-field"><div className="media-thumbnail">{value?.url ? <img src={value.url} alt={value.alt || "Selected artwork"} /> : <span>No image</span>}</div><div><label htmlFor={id}>{labelFor(name)}<input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || disabled} onChange={select} /></label><small className="field-help">{busy ? "Uploading…" : "JPEG, PNG, or WebP · Up to 10 MB. Uploaded files are public."}</small>{value && <><TextField name="alt" value={value.alt} onChange={alt => onChange({ ...value, alt })} disabled={disabled || busy} /><button type="button" className="quiet danger-text" disabled={disabled || busy} onClick={() => onChange(undefined)}>Remove image</button></>}{error && <p role="alert" className="admin-error">{error}</p>}</div></div>
}

export function Repeater({ name, value = [], onChange, template, render, disabled }) {
  function move(index, direction) { const items = [...value]; [items[index], items[index + direction]] = [items[index + direction], items[index]]; onChange(items) }
  return <div className="repeater"><h3>{labelFor(name)}</h3>{value.map((item, index) => <fieldset key={index} className="repeat-item" disabled={disabled}><legend>{labelFor(name)} {index + 1}</legend><div className="repeat-actions"><button type="button" className="quiet" aria-label={`Move item ${index + 1} up`} disabled={disabled || index === 0} onClick={() => move(index, -1)}>Move up</button><button type="button" className="quiet" aria-label={`Move item ${index + 1} down`} disabled={disabled || index === value.length - 1} onClick={() => move(index, 1)}>Move down</button><button type="button" className="quiet danger-text" onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove</button></div>{render(item, next => onChange(value.map((old, i) => i === index ? next : old)), index)}</fieldset>)}<button type="button" className="secondary" disabled={disabled} onClick={() => onChange([...value, structuredClone(template)])}>Add {name === "faq" ? "question" : "item"}</button></div>
}

export function ObjectFields({ value, onChange, disabled }) {
  return <div className="field-grid">{Object.entries(value).map(([key, item]) => Array.isArray(item) ? <StringList key={key} name={key} value={item} disabled={disabled} onChange={next => onChange({ ...value, [key]: next })} /> : <TextField key={key} name={key} value={item} disabled={disabled} onChange={next => onChange({ ...value, [key]: next })} />)}</div>
}

export function ProjectsField({ name, value, onChange, disabled }) {
  return <Repeater name={name} value={value} onChange={onChange} disabled={disabled} template={{ title: "", description: "", href: "", type: "" }} render={(project, update) => <><ObjectFields value={Object.fromEntries(Object.entries(project).filter(([key]) => key !== "image"))} onChange={fields => update({ ...project, ...fields })} disabled={disabled} /><ImageField name="Project image" value={project.image} onChange={image => { const next = { ...project, image }; if (!image) delete next.image; update(next) }} disabled={disabled} /></>} />
}
