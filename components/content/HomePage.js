import { useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Search } from "lucide-react"
import { getCollectionApps } from "@/lib/apps"
import { getAppIcon, getAppImages } from "@/lib/app-themes"
import CollectionLayout from "@/components/CollectionLayout"
import ClutterStage from "@/components/motion/ClutterStage"
import AppScenes from "@/components/motion/AppScenes"
import IndexList from "@/components/motion/IndexList"
import Breathe from "@/components/motion/Breathe"
import styles from "@/styles/Home.module.css"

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
      <div className={styles.searchField}><Search size={18} aria-hidden="true" /><input type="search" aria-label="Search apps" placeholder="Search apps" value={query} onChange={event => setQuery(event.target.value)} /></div>
      <div className={styles.filters} role="group" aria-label="Filter apps by category">{filters.map(filter => <button type="button" key={filter} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>)}</div>
      <label className={styles.sort}>Sort<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="alphabetical">A to Z</option></select></label>
    </div>
    <p className="sr-only" role="status" aria-live="polite">{visibleApps.length} {visibleApps.length === 1 ? "app" : "apps"} found.</p>
    <IndexList items={visibleApps.map(app => ({ key: app.slug, title: app.name, text: app.headline, note: app.status === "coming-soon" ? `${app.category}, coming soon` : app.category, href: `/${app.slug}`, icon: getAppIcon(app), image: getAppImages(app)[0]?.url }))}>
      {visibleApps.length === 0 && <div className={styles.emptyState}><h3>No apps found.</h3><p>Try another search or category.</p><button type="button" className="line-link" onClick={reset}>Clear search and filters</button></div>}
    </IndexList>
  </section>
}

export default function Home({ content }) {
  const home = content.home
  const catalog = getCollectionApps("app-store", content.apps)
  const featured = home.featuredSlugs.map(slug => catalog.find(app => app.slug === slug)).filter(app => app && app.status === "released" && app.storeUrl)
  return <CollectionLayout>
    <Head><title>{home.title}</title><meta name="description" content={home.description} /></Head>
    <main id="main-content">
      <ClutterStage collection="app-store" catalog={content.apps} headline={home.headline} titleId="hero-title" intro={home.intro} notes={home.trust} actions={<>
        <a href={home.primaryHref} className="btn">{home.primaryLabel} <ArrowDown size={18} aria-hidden="true" /></a>
        <a href={home.secondaryHref} className="btn btn-quiet">{home.secondaryLabel}</a>
      </>} />
      <section id="apps" aria-labelledby="featured-title">
        <div className={`${styles.wrap} ${styles.featuredHeading}`}><h2 id="featured-title">{home.featuredTitle}</h2><p>{home.featuredIntro} <a href="#all" className="line-link">Browse every app</a></p></div>
        <AppScenes apps={featured} />
      </section>
      <AppCatalog catalog={catalog} />
      <section id="approach" className={styles.approach} aria-labelledby="approach-title"><div id="about" className={styles.wrap}>
        <Breathe id="approach-title" text={home.approachTitle} className={styles.breathe} />
        <div className={styles.principles}>{home.principles.map(principle => <div key={principle.title}><h3>{principle.title}</h3><p>{principle.text}</p></div>)}</div>
      </div></section>
      <div id="ideas" className={styles.invitations}>
        <section className={styles.ideaCard} aria-labelledby="ideas-title"><h2 id="ideas-title">{home.ideaTitle}</h2><p>{home.ideaText}</p><Link href="/ideas" className="btn">Share your app idea <ArrowUpRight size={18} aria-hidden="true" /></Link></section>
        <section id="support" className={styles.supportCard} aria-labelledby="support-title"><h2 id="support-title">{home.supportTitle}</h2><p>{home.supportText}</p><Link href="/support" className="btn">Visit support <ArrowUpRight size={18} aria-hidden="true" /></Link></section>
      </div>
    </main>
  </CollectionLayout>
}
