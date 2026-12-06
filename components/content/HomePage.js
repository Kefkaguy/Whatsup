import { useState } from "react"
import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowDown, ArrowRight, ArrowUpRight, Plus, Search } from "lucide-react"
import { getCollectionApps } from "@/lib/apps"
import CollectionLayout from "@/components/CollectionLayout"
import CollectionGoal from "@/components/CollectionGoal"
import styles from "@/styles/Home.module.css"



function FeaturedApp({ app, index }) {
  const copy = { title: app.headline, description: app.shortDescription, tags: app.features.slice(0, 4) }
  return <article className={`${styles.featureCard} ${styles[app.slug] || styles.petcare}`} style={app.colors ? { background: app.colors.background, color: app.colors.text } : undefined}>
    <div className={styles.cardHeading}><span className={styles.eyebrow}>{String(index + 1).padStart(2, "0")} · {app.category}</span><Image src={app.iconImage?.url || app.iconPath || `/apps/${app.slug}-icon.jpg`} alt="" width={44} height={44} /></div>
    <h3>{app.name}. {copy.title}</h3>
    <p>{copy.description}</p>
    <ul className={styles.tags}>{copy.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
    <div className={styles.cardActions}>
      <a href={app.storeUrl} target="_blank" rel="noopener noreferrer" className={`${styles.button} ${styles.storeButton}`}>Get on the App Store<span className="sr-only"> for {app.name} (opens in a new tab)</span><ArrowUpRight size={16} aria-hidden="true" /></a>
      <Link href={`/${app.slug}`} className={styles.exploreLink}>Explore<span className="sr-only"> {app.name}</span><ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
  </article>
}

function AppCatalog({ catalog }) {
  const filters = ["All", ...new Set(catalog.map(app => app.category.split(" & ")[0]))]
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [sort, setSort] = useState("featured")
  const search = query.trim().toLocaleLowerCase()
  const visibleApps = catalog.filter(app => {
    const matchesCategory = category === "All" || app.category.toLowerCase().startsWith(category.toLowerCase())
    const matchesSearch = [app.name, app.category, app.summary, app.platform || "iPhone", ...app.features].join(" ").toLocaleLowerCase().includes(search)
    return matchesCategory && matchesSearch
  }).sort((a, b) => sort === "alphabetical" ? a.name.localeCompare(b.name) : sort === "newest" ? (b.releasedAt || "").localeCompare(a.releasedAt || "") : 0)
  const reset = () => { setQuery(""); setCategory("All"); setSort("featured") }

  return <section id="all" className={`${styles.wrap} ${styles.catalog}`} aria-labelledby="all-apps-title">
    <div className={styles.sectionHeading}><h2 id="all-apps-title">All apps</h2><p>{catalog.length} iPhone apps so far. More on the way.</p></div>
    <div className={styles.catalogControls}>
      <div className={styles.searchField}><Search size={17} aria-hidden="true" /><input type="search" aria-label="Search apps" placeholder="Search apps" value={query} onChange={event => setQuery(event.target.value)} /></div>
      <div className={styles.filters} role="group" aria-label="Filter apps by category">{filters.map(filter => <button type="button" key={filter} className={`${styles.chip} ${category === filter ? styles.activeChip : ""}`} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>)}</div>
      <label className={styles.sort}>Sort<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="alphabetical">A to Z</option></select></label>
    </div>
    <p className="sr-only" role="status" aria-live="polite">{visibleApps.length} {visibleApps.length === 1 ? "app" : "apps"} found.</p>
    <div className={styles.appList}>
      {visibleApps.map(app => <Link key={app.slug} href={`/${app.slug}`} className={styles.appLink}>
        <Image src={app.iconImage?.url || app.iconPath || `/apps/${app.slug}-icon.jpg`} alt="" width={52} height={52} />
        <span><strong>{app.name}</strong><small>{app.category} · {app.status === "coming-soon" ? "Coming soon" : "iPhone"}</small></span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </Link>)}
      {visibleApps.length === 0 && <div className={styles.emptyState}><h3>No apps found.</h3><p>Try another search or category.</p><button type="button" onClick={reset}>Clear search and filters <ArrowRight size={16} aria-hidden="true" /></button></div>}
      <Link href="/ideas" className={`${styles.appLink} ${styles.ideaApp}`}><span className={styles.plusIcon}><Plus size={26} aria-hidden="true" /></span><span><strong>More on the way</strong><small>Got an idea? Tell us</small></span><ArrowUpRight size={18} aria-hidden="true" /></Link>
    </div>
  </section>
}

export default function Home({ content }) {
  const home = content.home
  const catalog = getCollectionApps("app-store", content.apps)
  const featured = home.featuredSlugs.map(slug => catalog.find(app => app.slug === slug)).filter(app => app && app.status === "released" && app.storeUrl)
  return <CollectionLayout>
    <Head><title>{home.title}</title><meta name="description" content={home.description} /></Head>
    <main id="main-content">
      <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="hero-title">
        <div><p className={styles.eyebrow}>{home.eyebrow}</p><h1 id="hero-title" style={{ whiteSpace: "pre-line" }}>{home.headline}</h1></div>
        <div className={styles.heroDescription}><p>{home.intro}</p><div className={styles.buttonRow}><a href={home.primaryHref} className={`${styles.button} ${styles.darkButton}`}>{home.primaryLabel} <ArrowDown size={16} aria-hidden="true" /></a><a href={home.secondaryHref} className={`${styles.button} ${styles.lightButton}`}>{home.secondaryLabel}</a></div></div>
      </section>
      <div className={styles.trustStrip}><div className={styles.wrap}>{home.trust.map((text, index) => <span key={index}>{text}</span>)}</div></div>
      <CollectionGoal collection="app-store" catalog={content.apps} />
      <div className={styles.wrap}>
        <Link href="/ideas#share-idea" className={`${styles.button} ${styles.darkButton}`} style={{ marginTop: 24 }}>
          Suggest the next app <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <section id="apps" className={`${styles.wrap} ${styles.featured}`} aria-labelledby="featured-title">
        <div className={styles.featuredHeading}><h2 id="featured-title" style={{ whiteSpace: "pre-line" }}>{home.featuredTitle}</h2><p>{home.featuredIntro} <a href="#all">Browse every app</a></p></div>
        <div className={styles.featureGrid}>{featured.map((app, index) => <FeaturedApp key={app.slug} app={app} index={index} />)}</div>
      </section>
      <AppCatalog catalog={catalog} />
      <section id="approach" className={styles.approach} aria-labelledby="approach-title"><div id="about" className={styles.wrap}>
        <h2 id="approach-title">{home.approachTitle}</h2>
        <div className={styles.principles}>{home.principles.map(principle => <div key={principle.title}><h3>{principle.title}</h3><p>{principle.text}</p></div>)}</div>
      </div></section>
      <div id="ideas" className={`${styles.wrap} ${styles.invitations}`}>
        <section className={styles.ideaCard} aria-labelledby="ideas-title"><p className={styles.eyebrow}>Help shape what comes next</p><h2 id="ideas-title">{home.ideaTitle}</h2><p>{home.ideaText}</p><Link href="/ideas" className={`${styles.button} ${styles.darkButton}`}>Share your app idea <ArrowUpRight size={16} aria-hidden="true" /></Link></section>
        <section id="support" className={styles.supportCard} aria-labelledby="support-title"><p className={styles.eyebrow}>A human on the other end</p><h2 id="support-title">{home.supportTitle}</h2><p>{home.supportText}</p><Link href="/support" className={`${styles.button} ${styles.darkButton}`}>Visit support <ArrowUpRight size={16} aria-hidden="true" /></Link></section>
      </div>
    </main>
  </CollectionLayout>
}
