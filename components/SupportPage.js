import { useRef, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Plus, Search, X } from "lucide-react"
import AppStoreLink from "@/components/AppStoreLink"
import CollectionLayout from "@/components/CollectionLayout"
import Stretch from "@/components/motion/Stretch"
import Tidy from "@/components/motion/Tidy"
import { getAppIcon, getAppTheme, isDark, themeVars } from "@/lib/app-themes"
import { lineEm } from "@/lib/type-fit"
import styles from "@/styles/Support.module.css"

const topics = [
  { id: "all", label: "Everything" },
  { id: "reminders", label: "Reminders" },
  { id: "account", label: "Accounts" },
  { id: "privacy", label: "Privacy and data" },
  { id: "purchases", label: "Purchases and subscriptions" },
  { id: "install", label: "Installing and setup" },
]

function questionTopic(question) {
  if (/account|sign.?in/i.test(question)) return "account"
  if (/reminder|notification/i.test(question)) return "reminders"
  if (/purchase|subscription|pro include|print qr|share my boxes/i.test(question)) return "purchases"
  if (/data|private|photos uploaded|original|license/i.test(question)) return "privacy"
  if (/download|install|internet|windows|format/i.test(question)) return "install"
  return "all"
}


function Answer({ item }) {
  if (!Array.isArray(item.answer)) return <p>{item.answer}</p>
  const List = item.ordered ? "ol" : "ul"
  return <List>{item.answer.map(line => <li key={line}>{line}</li>)}</List>
}

export default function SupportPage({ app, catalog = [] }) {
  const apps = catalog
  const questions = apps.flatMap(app => app.faq.map(item => ({ ...item, app, topic: questionTopic(item.question) })))
  const commonQuestions = questions.filter(item => /account|cancel|restore|private|reminders are/i.test(item.question))
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState("all")
  const [showAll, setShowAll] = useState(false)
  const [appSlug, setAppSlug] = useState("")
  const resultsRef = useRef(null)
  const search = query.trim().toLowerCase()
  const selectedTopic = topics.find(item => item.id === topic)
  const selectedApp = app || apps.find(item => item.slug === appSlug)
  const pageQuestions = app ? questions.filter(item => item.app.slug === app.slug) : questions
  const availableTopics = app ? topics.filter(item => item.id === "all" || pageQuestions.some(question => question.topic === item.id)) : topics
  const matchingQuestions = pageQuestions.filter(item =>
    (topic === "all" || item.topic === topic) &&
    [item.app.name, item.question, ...(Array.isArray(item.answer) ? item.answer : [item.answer])].join(" ").toLowerCase().includes(search)
  )
  const visibleQuestions = !app && topic === "all" && !search && !showAll ? commonQuestions : matchingQuestions
  const emailUrl = `mailto:${selectedApp?.supportEmail || "support@kefcore.com"}${selectedApp ? `?subject=${encodeURIComponent(`${selectedApp.name} support`)}` : ""}`

  function searchHelp(event) {
    event.preventDefault()
    // A submitted search covers every topic, including when a previous filter was selected.
    setTopic("all")
    resultsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" })
  }

  const theme = app && getAppTheme(app)
  const email = selectedApp?.supportEmail || "support@kefcore.com"

  return <CollectionLayout>
    <Head><title>{app ? `${app.name} Support | KefCore` : "Support | KefCore"}</title><meta name="description" content={app ? `${app.name} support, frequently asked questions, and personal help from KefCore.` : `Find answers and personal support for ${apps.map(item => item.name).join(", ")}.`} /><link rel="canonical" href={`https://www.kefcore.com/support${app ? `/${app.slug}` : ""}`} /></Head>
    <main id="main-content" className={styles.page} data-nav={theme && isDark(theme.background) ? "light" : undefined}>
      <section className={`${styles.hero} ${app ? styles.appHero : ""}`} style={theme ? themeVars(theme) : undefined} aria-labelledby="support-heading">
        {app && <Link href="/support" className={styles.backLink}><ArrowLeft size={18} aria-hidden="true" />All support</Link>}
        {app ? <h1 id="support-heading"><span className={styles.roomy} style={{ "--em": Math.max(lineEm(app.name), 5) }}>{app.name}</span>{" "}<span className={styles.sub}>support</span></h1>
          : <h1 id="support-heading"><span className={styles.tight} style={{ "--em": lineEm("Let’s make it") }}>Let’s make it</span>{" "}<span className={styles.roomy} style={{ "--em": lineEm("simple.") }}>simple.</span></h1>}
        <div className={styles.heroBottom}>
          <div className={styles.intro}><p>{app ? app.supportSubtitle || app.supportIntro : "Search for an answer, pick your app, or write to us. A real person reads every message."}</p>
            {app && <div className={styles.appActions}><AppStoreLink app={app} className={styles.download} /><Link href={`/${app.slug}`} className="line-link">See how {app.name} works</Link></div>}</div>
          <form className={styles.search} role="search" aria-label="Support" onSubmit={searchHelp}>
            <Search size={24} aria-hidden="true" />
            <label htmlFor="support-search" className="sr-only">Search help</label>
            <input id="support-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={app ? `Search ${app.name} help` : "Search all help"} />
            {query && <button type="button" className={styles.clearSearch} onClick={() => setQuery("")} aria-label="Clear search"><X size={20} /></button>}
            <button type="submit" className="btn">Search</button>
          </form>
        </div>
      </section>

      {!app && <section className={styles.apps} aria-labelledby="apps-heading">
        <h2 id="apps-heading">Which app?</h2>
        <Tidy className={styles.shelf}>{apps.map(item => <Link key={item.slug} href={`/support/${item.slug}`} className={styles.appTile}><Image src={getAppIcon(item)} alt="" width={320} height={320} /><span>{item.name}</span></Link>)}</Tidy>
      </section>}

      <section ref={resultsRef} className={styles.faq} aria-labelledby="questions-heading">
        <div className={styles.faqSide}>
          <h2 id="questions-heading">{search ? "Search results" : "Common questions"}</h2>
          <fieldset className={styles.topics}><legend>What’s it about?</legend>{availableTopics.map(({ id, label }) => <label key={id}><input type="radio" className="sr-only" name="support-topic" value={id} checked={topic === id} onChange={() => setTopic(id)} aria-controls="support-answers" /><span>{label}</span></label>)}</fieldset>
        </div>
        <div id="support-answers" className={styles.answers}>
          <p className="sr-only" role="status" aria-live="polite">{visibleQuestions.length} {visibleQuestions.length === 1 ? "answer" : "answers"} found{topic !== "all" ? ` for ${selectedTopic.label}` : ""}.</p>
          {visibleQuestions.map(item => <details key={`${item.app.slug}-${item.question}`} className={styles.question}>
            <summary>{!app && <Image src={getAppIcon(item.app)} alt="" width={44} height={44} />}<span>{!app && <small>{item.app.name}</small>}{item.question}</span><Plus className={styles.plus} size={26} aria-hidden="true" /></summary>
            <div className={`${styles.answer} ${app ? "" : styles.indented}`}><Answer item={item} />{!app && <Link href={`/support/${item.app.slug}`} className="line-link">More {item.app.name} help</Link>}</div>
          </details>)}
          {!visibleQuestions.length && <div className={styles.empty}><p>{search ? `Nothing matches “${query.trim()}”.` : "No answers here yet."} Try another word, or write to us below.</p><button type="button" className="line-link" onClick={() => { setQuery(""); setTopic("all") }}>Show all questions</button></div>}
          {!app && topic === "all" && !search && !showAll && <button type="button" className={`btn ${styles.more}`} onClick={() => setShowAll(true)}>Show all {questions.length} questions</button>}
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="contact-heading">
        <div className={styles.contactTop}>
          <h2 id="contact-heading">Still stuck? Write to us.</h2>
          <div><p>{app ? app.supportFooter || `Tell us what’s happening in ${app.name} and we’ll help you with the next step.` : "Tell us which app you use and what’s happening. We’ll help you with the next step."}</p>
            {!app && <label className={styles.appPicker}>Your app<select value={appSlug} onChange={event => setAppSlug(event.target.value)}><option value="">Choose an app</option>{apps.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>}
            {selectedApp?.responseTime && <p className={styles.reply}>Replies: {selectedApp.responseTime.charAt(0).toLowerCase() + selectedApp.responseTime.slice(1)}</p>}</div>
        </div>
        <a href={emailUrl} className={styles.mail} style={{ "--em": lineEm(email) }}><Stretch from={50} to={104} start="top 100%" end="top 60%">{email}</Stretch></a>
      </section>
      <nav className={styles.legal} aria-label="Legal">{(app?.legalLinks || [{ label: "Privacy", href: app?.privacyPath || "/privacy" }, { label: "Terms", href: "/terms" }, { label: "EULA", href: "/eula" }]).map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<Link href="/data-deletion">Data deletion request</Link></nav>
    </main>
  </CollectionLayout>
}
