import { useRef, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowUpRight, Bell, CreditCard, Download, Grid2X2, LockKeyhole, Plus, Search, UserRound, X } from "lucide-react"
import Reveal from "@/components/Reveal"
import AppStoreLink from "@/components/AppStoreLink"
import styles from "@/styles/Support.module.css"

const topics = [
  { id: "all", label: "All questions", description: "Browse everything, or choose a topic above to narrow it down.", icon: Grid2X2, color: "#c6f24e" },
  { id: "reminders", label: "Reminders", description: "When notifications are not showing up.", icon: Bell, color: "#ffd66b" },
  { id: "account", label: "Accounts", description: "Questions about whether you need an account and signing in.", icon: UserRound, color: "#d6e5cf" },
  { id: "privacy", label: "Privacy and data", description: "Where your information lives and who can see it.", icon: LockKeyhole, color: "#fff" },
  { id: "purchases", label: "Purchases and subscriptions", description: "Restoring purchases, and managing or cancelling a subscription.", icon: CreditCard, color: "#ffd66b" },
  { id: "install", label: "Installing and setup", description: "Getting an app onto your device and ready to use.", icon: Download, color: "#d6e5cf" },
]
const appColors = { boxspot: "#1b5e3f", liftcore: "#0f1a33", petcare: "#d6e5cf", spendpause: "#ffd66b", kefcull: "#a8c7fa" }
const colorFor = app => app.colors?.background || appColors[app.slug] || "#1b5e3f"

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

  return (
    <div className={styles.page}>
      <Head><title>{app ? `${app.name} Support | KefCore` : "Support | KefCore"}</title><meta name="description" content={app ? `${app.name} support, frequently asked questions, and personal help from KefCore.` : "Find answers and personal support for KefCull, SpendPause, BoxSpot, LiftCore, and PetCare+."} /><link rel="canonical" href={`https://www.kefcore.com/support${app ? `/${app.slug}` : ""}`} /></Head>
      <a href="#support-content" className={styles.skipLink}>Skip to support</a>
      <main id="support-content" className={styles.wrap}>
        {app && <Link href="/support" className={styles.backLink}><ArrowLeft size={17} aria-hidden="true" />Support center</Link>}
        <section className={`${styles.hero} ${app ? styles.appHero : ""}`} aria-labelledby="support-heading">
          <div>
            <p className={`${styles.eyebrow} ${styles.enter}`}>{app ? "Made with care. Supported with care." : "A human on the other end"}</p>
            <h1 id="support-heading" className={styles.enter}>{app ? <>{app.name} <span className={styles.highlight}>support</span></> : <>Let’s make things <span className={styles.highlight}>simple.</span></>}</h1>
            <p className={`${styles.intro} ${styles.enter}`}>{app ? app.supportSubtitle || app.supportIntro : "Find answers, get to know your app, or reach out to us. A little help is always close by."}</p>
            {app && <div className={styles.appActions}><AppStoreLink app={app} className={styles.download} /><Link href={`/${app.slug}`} className={styles.explore}>Explore {app.name}<ArrowUpRight size={17} aria-hidden="true" /></Link></div>}
          </div>
          <div className={styles.chat} aria-hidden="true">
            <div className={`${styles.bubble} ${styles.left}`}>{app ? `Hi! Need a hand with ${app.name}?` : "Hi! How can we help?"}</div>
            <div className={`${styles.bubble} ${styles.right}`}>{app ? app.faq[0]?.question || "How can I get help?" : "My reminders aren’t appearing."}</div>
            <div className={`${styles.bubble} ${styles.left}`}><span className={styles.typing}><i /><i /><i /></span></div>
          </div>
        </section>

        <form className={styles.search} role="search" aria-label="Support" onSubmit={searchHelp}>
          <Search size={24} aria-hidden="true" />
          <label htmlFor="support-search" className="sr-only">Search help</label>
          <input id="support-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={app ? `Search ${app.name} help…` : "Search apps, subscriptions, reminders…"} />
          {query && <button type="button" className={styles.clearSearch} onClick={() => setQuery("")} aria-label="Clear search"><X size={18} /></button>}
          <button type="submit" className={styles.searchButton}>Search</button>
        </form>

        {!app && <nav className={styles.appLinks} aria-label="App support pages">{apps.filter(item => item.collection === "app-store").map(item => <Link key={item.slug} href={`/support/${item.slug}`}><span className={styles.appDot} style={{ background: colorFor(item) }} />{item.name} support<ArrowUpRight size={16} aria-hidden="true" /></Link>)}</nav>}

        <Reveal as="section" className={styles.picker} aria-labelledby="topics-heading">
          <p className={styles.eyebrow}>Start here</p>
          <h2 id="topics-heading">What’s going on?</h2>
          <p className={styles.description}>Pick whatever sounds closest. We’ll show the answers that fit.</p>
          <div className={styles.topics} role="radiogroup" aria-label="Topic">
            {availableTopics.map(({ id, label, color, icon: Icon }) => <label key={id} className={styles.topic} style={{ "--topic-color": color }}>
              <input type="radio" name="support-topic" value={id} checked={topic === id} onChange={() => setTopic(id)} aria-controls="support-answers" />
              <span className={styles.topicBody}><span className={styles.topicIcon}><Icon size={22} strokeWidth={2} aria-hidden="true" /></span>{label}</span>
            </label>)}
          </div>
        </Reveal>

        <section ref={resultsRef} className={styles.faq} aria-labelledby="questions-heading">
          <Reveal className={styles.sticky}>
            <p className={styles.eyebrow}>Quick answers</p>
            <h2 id="questions-heading">{search ? "Search results" : "Common questions"}</h2>
            <div className={styles.topicNote}><h3>{selectedTopic.label}</h3><p>{app && topic === "all" ? app.supportAbout || `Answers to your questions about ${app.name}. Choose a topic above to narrow it down.` : selectedTopic.description}</p></div>
            {search && <p className={styles.queryNote}>Results for “{query.trim()}”</p>}
          </Reveal>
          <div id="support-answers" className={styles.answers}>
            <p className="sr-only" role="status" aria-live="polite">{visibleQuestions.length} {visibleQuestions.length === 1 ? "answer" : "answers"} found{topic !== "all" ? ` for ${selectedTopic.label}` : ""}.</p>
            {visibleQuestions.map(item => <details key={`${item.app.slug}-${item.question}`} className={styles.question}>
              <summary><span className={styles.questionText}><span className={styles.tag}><i style={{ background: colorFor(item.app) }} />{item.app.name}</span><span className={styles.questionTitle}>{item.question}</span></span><span className={styles.plus}><Plus size={18} strokeWidth={2.2} aria-hidden="true" /></span></summary>
              <div className={styles.answer}><Answer item={item} />{!app && <Link href={`/support/${item.app.slug}`} className={styles.appHelp}>More {item.app.name} help <ArrowUpRight size={15} aria-hidden="true" /></Link>}</div>
            </details>)}
            {!visibleQuestions.length && <div className={styles.empty}><p>No matching answers. Try another app name or topic, or send us a note below.</p><button type="button" onClick={() => { setQuery(""); setTopic("all") }}>Clear filters <X size={16} aria-hidden="true" /></button></div>}
            {!app && topic === "all" && !search && !showAll && <button type="button" className={styles.moreQuestions} onClick={() => setShowAll(true)}>Browse all {questions.length} questions <Plus size={18} aria-hidden="true" /></button>}
          </div>
        </section>

        <Reveal as="section" className={styles.contact} aria-labelledby="contact-heading">
          <div><h2 id="contact-heading">Still need a hand?</h2><p>{app ? app.supportFooter || `Have a question or an idea for ${app.name}? Send us a short description of what’s happening. We’ll help you take the next step.` : "Send us your app name and a short description of what’s happening. We’ll help you take the next step."}</p></div>
          <div className={styles.contactActions}>
            {app ? <span className={styles.appPill}>{app.name}</span> : <label className={styles.appPicker}><span className="sr-only">App name for support</span><select value={appSlug} onChange={event => setAppSlug(event.target.value)}><option value="">App name</option>{apps.map(app => <option key={app.slug} value={app.slug}>{app.name}</option>)}</select></label>}
            <a href={emailUrl} className={styles.mail}>{selectedApp?.supportEmail || "support@kefcore.com"}</a>
            {!app && selectedApp && <Link href={`/support/${selectedApp.slug}`} className={styles.selectedAppHelp}>{selectedApp.name} support <ArrowUpRight size={17} aria-hidden="true" /></Link>}
            {app?.responseTime && <p className={styles.responseTime}>{app.responseTime}</p>}
          </div>
        </Reveal>
        <nav className={styles.legal} aria-label="Legal">{(app?.legalLinks || [{ label: "Privacy", href: app?.privacyPath || "/privacy" }, { label: "Terms", href: "/terms" }, { label: "EULA", href: "/eula" }]).map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<Link href="/data-deletion">Data deletion request</Link></nav>
      </main>
      <footer className={`${styles.wrap} ${styles.footer}`}><Link href="/" className={styles.brand} aria-label="KefCore home"><Image src="/brand/kefcore-icon.png" width={32} height={32} alt="" />KefCore</Link><p>Thoughtful apps. A simpler everyday.</p><a href="mailto:hello@kefcore.com">Say hello</a></footer>
    </div>
  )
}
