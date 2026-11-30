import Head from "next/head"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"
import { categories } from "@/lib/idea-schema.mjs"
import IdeaBotCheck from "@/components/IdeaBotCheck"
import Footer from "@/components/Footer"
import styles from "@/styles/Ideas.module.css"

const initial = { title: "", description: "", category: categories[0], author: "", website: "", rules: false }
const publicSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""

export default function IdeasPage() {
  const [concept, setConcept] = useState("")
  const [form, setForm] = useState(initial)
  const [ideas, setIdeas] = useState([])
  const [accepting, setAccepting] = useState(false)
  const [siteKey, setSiteKey] = useState(publicSiteKey)
  const [loading, setLoading] = useState(true)
  const [boardError, setBoardError] = useState("")
  const [filter, setFilter] = useState("All ideas")
  const [token, setToken] = useState("")
  const [resetKey, setResetKey] = useState(0)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState(false)
  const titleInput = useRef(null)

  async function loadBoard(signal) {
    setLoading(true); setBoardError("")
    try {
      const response = await fetch("/api/ideas", { signal })
      const data = await response.json()
      setSiteKey(data.turnstileSiteKey || publicSiteKey)
      if (!response.ok) throw new Error(data.error)
      setIdeas(data.ideas); setAccepting(Boolean(data.accepting))
    } catch (error) {
      if (error.name !== "AbortError") { setBoardError("The idea board couldn’t load. Please try again."); setAccepting(false) }
    } finally { if (!signal?.aborted) setLoading(false) }
  }
  useEffect(() => { const controller = new AbortController(); loadBoard(controller.signal); return () => controller.abort() }, [])
  const update = event => setForm(value => ({ ...value, [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value }))
  function addDetails(event) {
    event.preventDefault()
    const title = concept.trim()
    if (title && !form.title) setForm(value => ({ ...value, title: title.charAt(0).toUpperCase() + title.slice(1) }))
    document.getElementById("share-idea")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    titleInput.current?.focus({ preventScroll: true })
  }
  async function submit(event) {
    event.preventDefault()
    if (sending || !accepting || !token) return
    setSending(true); setMessage(""); setSuccess(false)
    try {
      const response = await fetch("/api/ideas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, token }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Please try again later.")
      setMessage(data.message); setSuccess(true); setForm(initial); setConcept("")
    } catch (error) { setMessage(error.message || "We couldn’t save your idea. Please try again later.") }
    finally { setSending(false); setToken(""); setResetKey(value => value + 1) }
  }
  const visibleIdeas = filter === "All ideas" ? ideas : ideas.filter(idea => idea.category === filter)
  return <div className={styles.page}>
    <Head><title>Offline app ideas | KefCore</title><meta name="description" content="Wouldn’t it be nice if your phone could help? Share an everyday problem and help shape the next useful offline KefCore app." /></Head>
    <main>
      <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="ideas-title">
        <p className={styles.eyebrow}>Small ideas. Real possibilities.</p>
        <h1 id="ideas-title">Wouldn’t it be nice if</h1>
        <form onSubmit={addDetails} className={styles.conceptForm}>
          <div className={styles.sentence}><label htmlFor="idea-concept" className="sr-only">What do you wish your phone could do?</label><input id="idea-concept" value={concept} onChange={event => setConcept(event.target.value)} maxLength={80} placeholder="my phone remembered..." autoComplete="off" /><span aria-hidden="true">?</span></div>
          <button type="button" className={styles.examplePrompt} onClick={() => setConcept("my receipts sorted themselves")}>Try: ...my receipts sorted themselves</button>
          <button type="submit" className={`${styles.button} ${styles.darkButton}`}>Add the details</button>
        </form>
        <p className={styles.heroNote}>No account needed. Useful apps that work offline, by design.</p>
      </section>
      <div className={styles.marquee} role="img" aria-label="Simple. Offline. Useful."><div className={styles.marqueeTrack} aria-hidden="true">{[0, 1].map(copy => <div key={copy} className={styles.marqueeGroup}><span>Simple</span><i>•</i><strong>Offline</strong><i>•</i><span>Useful</span><i>•</i></div>)}</div></div>
      <section id="share-idea" className={`${styles.wrap} ${styles.formLayout}`} aria-labelledby="form-title">
        <div className={styles.notebook}>
          <h2 id="form-title">Page one of your idea.</h2>
          {!loading && !accepting && <div className={styles.notice} role="status"><p>The idea form is temporarily unavailable. You can keep drafting below.</p><button type="button" onClick={() => loadBoard()}>Try again</button></div>}
          <form onSubmit={submit}>
            <fieldset className={styles.fields} disabled={sending}>
              <div className={styles.field}><label htmlFor="idea-title">Give it a short title <span>Required</span></label><input ref={titleInput} id="idea-title" name="title" value={form.title} onChange={update} minLength={5} maxLength={80} placeholder="My offline freezer list" required /></div>
              <fieldset className={styles.categoryField}><legend>What’s it for?</legend><div className={styles.categoryChoices}>{categories.map(category => <label key={category} className={`${styles.categoryChip} ${form.category === category ? styles.selectedChip : ""}`}><input className="sr-only" type="radio" name="category" value={category} checked={form.category === category} onChange={update} />{category.replaceAll(" & ", " and ")}</label>)}</div></fieldset>
              <div className={styles.field}><label htmlFor="idea-description">Tell us how it would help <span>Required</span></label><textarea id="idea-description" name="description" value={form.description} onChange={update} minLength={30} maxLength={1000} rows={5} placeholder="What problem does it solve? What would it do offline?" aria-describedby="idea-description-hint" required /><p id="idea-description-hint" className={styles.hint}>30 to 1,000 characters · {form.description.length.toLocaleString("en-US")}/1,000</p></div>
              <div className={styles.field}><label htmlFor="idea-author">Your name or nickname <span>Optional</span></label><input id="idea-author" name="author" value={form.author} onChange={update} maxLength={40} placeholder="Leave blank to stay anonymous" autoComplete="nickname" /></div>
              <div className={styles.honeypot} aria-hidden="true"><label htmlFor="idea-website">Leave this empty</label><input id="idea-website" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" /></div>
              <label className={styles.rules}><input name="rules" type="checkbox" checked={form.rules} onChange={update} required /><span>I agree to the ground rules and understand my idea and nickname may be public after review.</span></label>
              <IdeaBotCheck siteKey={siteKey} onToken={setToken} resetKey={resetKey} />
              {message && <p className={`${styles.formMessage} ${success ? styles.success : ""}`} role={success ? "status" : "alert"}>{success && <Check size={18} aria-hidden="true" />}{message}</p>}
              <button className={`${styles.button} ${styles.darkButton} ${styles.submit}`} type="submit" disabled={!accepting || !token || sending}>{sending ? "Saving your idea…" : "Send my idea"}</button>
              <p className={styles.formFootnote}>Saved online. Reviewed by a human. <Link href="/privacy#website">How we handle your submission</Link></p>
            </fieldset>
          </form>
        </div>
        <aside className={styles.notes} aria-label="Before you share your idea">
          <div className={`${styles.note} ${styles.greenNote}`}><h3>Ground rules</h3><p>No 18+ content, hate, harassment, offensive content, spam, ads, or links. Please keep it kind and don’t include private information.</p></div>
          <div className={`${styles.note} ${styles.exampleNote}`}><h3>For example</h3><p>An app to remember what’s in my freezer, so I can plan dinner without opening every drawer.</p></div>
          <div className={`${styles.note} ${styles.yellowNote}`}><h3>Good to know</h3><p>Three ideas per day per connection. Every idea is reviewed; submitting doesn’t guarantee publication or development.</p></div>
        </aside>
      </section>
      <section className={`${styles.wrap} ${styles.board}`} aria-labelledby="idea-board-heading">
        <div className={styles.boardHeading}><div><p className={styles.eyebrow}>The community notebook</p><h2 id="idea-board-heading">A place for<br />possibilities.</h2></div><p>Ideas from people like you.<br />Reviewed, then shared here.</p></div>
        <div className={styles.filters} role="group" aria-label="Filter ideas by category">{["All ideas", ...categories].map(category => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category.replaceAll(" & ", " and ")}</button>)}</div>
        {loading ? <div className={styles.empty} role="status"><p>Opening the notebook…</p></div> : boardError ? <div className={styles.empty} role="alert"><h3>The notebook is taking a short break.</h3><p>{boardError}</p><button type="button" className={`${styles.button} ${styles.accentButton}`} onClick={() => loadBoard()}>Try again</button></div> : visibleIdeas.length ? <div className={styles.ideaGrid}>{visibleIdeas.map(idea => <article className={styles.communityIdea} key={idea.id}><span className={styles.eyebrow}>{idea.category}</span><h3>{idea.title}</h3><p>{idea.description}</p><div><span>{idea.author || "An anonymous thinker"}</span><time dateTime={idea.createdAt}>{idea.createdAt.slice(0, 10)}</time></div></article>)}</div> : <div className={styles.empty}>
          <div className={styles.emptyCopy}><h3>{filter === "All ideas" ? "A fresh page, waiting for good ideas." : "No ideas in this corner yet."}</h3><p>Once an idea is approved, it will be pinned up here.<br />Yours could be the first.</p><a href="#share-idea" className={`${styles.button} ${styles.accentButton}`}>Start with your idea</a></div>
          <div className={styles.emptyPins} aria-hidden="true"><span>Your idea</span><span>Next idea</span><span>Maybe yours?</span></div>
        </div>}
      </section>
    </main>
    <Footer />
  </div>
}
