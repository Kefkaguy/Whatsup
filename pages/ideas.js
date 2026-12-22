import Head from "next/head"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowDown, Check } from "lucide-react"
import { categories } from "@/lib/idea-schema.mjs"
import IdeaBotCheck from "@/components/IdeaBotCheck"
import IdeaTile from "@/components/IdeaTile"
import CollectionLayout from "@/components/CollectionLayout"
import FitInput from "@/components/motion/FitInput"
import Tidy from "@/components/motion/Tidy"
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
  const still = useReducedMotion()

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
  const draftTitle = form.title.trim() || concept.trim() || "Your idea"
  const draft = { title: draftTitle.charAt(0).toUpperCase() + draftTitle.slice(1), description: form.description.trim() || "What it does will show up here as you write.", category: form.category, author: form.author.trim() }
  const tilt = [-4, 3, -2, 5, -5][categories.indexOf(form.category)]

  return <CollectionLayout>
    <Head><title>Offline app ideas | KefCore</title><meta name="description" content="Wouldn’t it be nice if your phone could help? Share an everyday problem and help shape the next useful offline KefCore app." /></Head>
    <main id="main-content" className={styles.page}>
      <section className={styles.hero} aria-labelledby="ideas-title">
        <h1 id="ideas-title">Wouldn’t it be <span>nice if</span></h1>
        <form onSubmit={addDetails}>
          <label htmlFor="idea-concept" className="sr-only">What do you wish your phone could do?</label>
          <div className={styles.sentence}><FitInput id="idea-concept" className={`stretch ${styles.concept}`} value={concept} onChange={event => setConcept(event.target.value)} maxLength={80} placeholder="my phone remembered" autoComplete="off" /><span aria-hidden="true">?</span></div>
          <div className={styles.heroActions}>
            <button type="submit" className="btn">Turn it into an idea <ArrowDown size={18} aria-hidden="true" /></button>
            <button type="button" className="line-link" onClick={() => setConcept("my receipts sorted themselves")}>Try “my receipts sorted themselves”</button>
          </div>
        </form>
        <p className={styles.heroNote}>Tell us a small everyday problem. It could become the next KefCore app. No account needed.</p>
      </section>

      <section id="share-idea" className={styles.share} aria-labelledby="form-title">
        <div className={styles.formColumn}>
          <h2 id="form-title">Tell us more</h2>
          {!loading && !accepting && <div className={styles.notice} role="status"><p>We can’t take ideas right now. You can keep writing below.</p><button type="button" className="line-link" onClick={() => loadBoard()}>Try again</button></div>}
          <form onSubmit={submit}>
            <fieldset className={styles.fields} disabled={sending}>
              <div className={styles.field}><label htmlFor="idea-title">Short title</label><input ref={titleInput} id="idea-title" name="title" value={form.title} onChange={update} minLength={5} maxLength={80} placeholder="My offline freezer list" required /></div>
              <div className={styles.field}><label htmlFor="idea-description">How would it help?</label><textarea id="idea-description" name="description" value={form.description} onChange={update} minLength={30} maxLength={1000} rows={5} placeholder="An app to remember what’s in my freezer, so I can plan dinner without opening every drawer." aria-describedby="idea-description-hint" required /><p id="idea-description-hint" className={styles.hint}>30 to 1,000 characters. {form.description.length.toLocaleString("en-US")} so far.</p></div>
              <fieldset className={styles.categoryField}><legend>What’s it for?</legend><div>{categories.map(category => <label key={category} className={styles.category}><input className="sr-only" type="radio" name="category" value={category} checked={form.category === category} onChange={update} /><span>{category.replaceAll(" & ", " and ")}</span></label>)}</div></fieldset>
              <div className={styles.field}><label htmlFor="idea-author">Your name or nickname <span>(optional)</span></label><input id="idea-author" name="author" value={form.author} onChange={update} maxLength={40} placeholder="Leave blank to stay anonymous" autoComplete="nickname" /></div>
              <div className={styles.honeypot} aria-hidden="true"><label htmlFor="idea-website">Leave this empty</label><input id="idea-website" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" /></div>
              <label className={styles.rules}><input name="rules" type="checkbox" checked={form.rules} onChange={update} required /><span>I agree to the ground rules and understand my idea and nickname may be public after review.</span></label>
              <IdeaBotCheck siteKey={siteKey} onToken={setToken} resetKey={resetKey} />
              {message && <p className={`${styles.formMessage} ${success ? styles.success : ""}`} role={success ? "status" : "alert"}>{success && <Check size={20} aria-hidden="true" />}{message}</p>}
              <button className={`btn ${styles.submit}`} type="submit" disabled={!accepting || !token || sending}>{sending ? "Sending…" : "Send my idea"}</button>
              <p className={styles.hint}>Saved online and read by a person. <Link href="/privacy#website" className="line-link">How we handle it</Link></p>
            </fieldset>
          </form>
        </div>
        <aside className={styles.side} aria-label="Before you share your idea">
          <motion.div key={form.category} className={styles.draft} aria-hidden="true" initial={still ? false : { rotate: tilt * -4, scale: 0.9 }} animate={{ rotate: still ? 0 : tilt, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}><IdeaTile idea={draft} as="div" heading="p" className={styles.draftTile} /></motion.div>
          <h3>Ground rules</h3>
          <ul><li>Keep it kind. No 18+ content, hate, harassment, spam, ads or links.</li><li>Leave out private information.</li><li>Up to three ideas a day per connection.</li><li>We read every idea, but can’t promise to publish or build each one.</li></ul>
        </aside>
      </section>

      <section className={styles.board} aria-labelledby="idea-board-heading">
        <div className={styles.boardHeading}><h2 id="idea-board-heading">Ideas from people like you</h2>{ideas.length > 0 && <div className={styles.filters} role="group" aria-label="Filter ideas by category">{["All ideas", ...categories].map(category => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category.replaceAll(" & ", " and ")}</button>)}</div>}</div>
        {loading ? <p className={styles.empty} role="status">Loading ideas…</p> : boardError ? <div className={styles.empty} role="alert"><p>{boardError}</p><button type="button" className="btn" onClick={() => loadBoard()}>Try again</button></div> : visibleIdeas.length ? <Tidy key={filter} className={styles.ideaGrid}>{visibleIdeas.map(idea => <IdeaTile key={idea.id} idea={idea} />)}</Tidy> : <div className={styles.emptyBoard}>
          <div className={styles.emptyCopy}><p>{filter === "All ideas" ? "The first tile is still free. Once an idea is approved, it goes up here." : "Nothing in this category yet."}</p><a href="#share-idea" className="btn">Share your idea</a></div>
          <span aria-hidden="true">1</span><span aria-hidden="true">2</span><span aria-hidden="true">3</span>
        </div>}
      </section>
    </main>
  </CollectionLayout>
}
