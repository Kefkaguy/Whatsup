import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from "lucide-react"
import CollectionLayout from "@/components/CollectionLayout"
import CollectionGoal from "@/components/CollectionGoal"
import { getCollectionApps } from "@/lib/apps"
import styles from "@/styles/Home.module.css"


export default function WindowsPage({ content }) {
  const windowsApps = getCollectionApps("windows", content.apps)
  return <CollectionLayout>
    <Head><title>Windows apps | KefCore</title><meta name="description" content="Independent Windows apps built with care. Explore KefCull, private offline photo culling, and follow the KefCore Windows collection." /></Head>
    <main id="main-content">
      <section className={`${styles.wrap} ${styles.hero} ${styles.windowsHero}`} aria-labelledby="windows-title">
        <div><p className={styles.eyebrow}>Independent apps for Windows</p><h1 id="windows-title">Less friction.<br />More <span>focus.</span></h1></div>
        <div className={styles.heroDescription}><p>Thoughtful desktop tools that give you room to do your thing. Built for Windows, with your work and your privacy close to home.</p><div className={styles.buttonRow}><a href="#apps" className={`${styles.button} ${styles.darkButton}`}>See Windows apps <ArrowDown size={16} aria-hidden="true" /></a><Link href="/" className={`${styles.button} ${styles.lightButton}`}>iPhone apps <ArrowUpRight size={16} aria-hidden="true" /></Link></div></div>
      </section>
      <div className={styles.trustStrip}><div className={styles.wrap}><span>Privacy first</span><span>Offline ready</span><span>Your files stay yours</span><span>Built with care</span></div></div>
      <CollectionGoal collection="windows" catalog={content.apps} />
      <section id="apps" className={`${styles.wrap} ${styles.windowsCollection}`} aria-labelledby="windows-apps-title">
        <div className={styles.featuredHeading}><h2 id="windows-apps-title">Built for<br />your desktop.</h2><p>{windowsApps.length} {windowsApps.length === 1 ? "app" : "apps"} in the Windows collection. Small tools, considered details, and more on the way.</p></div>
        <div className={styles.windowsCards}>{windowsApps.map(app => <article key={app.slug} className={styles.windowsCard}>
          <div className={styles.windowsCardMain}>
            <div className={styles.windowsAppName}><Image src={app.iconImage?.url || app.iconPath} alt="" width={56} height={56} /><div><p className={styles.eyebrow}>{app.category}</p><h3>{app.name}</h3></div></div>
            <h4>{app.headline}</h4><p>{app.shortDescription}</p>
            <div className={styles.buttonRow}>
              {app.status === "released" && app.downloadUrl ? <a href={app.downloadUrl} target="_blank" rel="noopener noreferrer" className={`${styles.button} ${styles.windowsDownload}`}>Download for Windows <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only">: {app.name}, GitHub release (opens in a new tab)</span></a> : <span>Coming soon to Windows</span>}
              <Link href={`/${app.slug}`} className={styles.exploreLink}>Explore {app.name} <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className={styles.windowsCardDetails}><span className={styles.eyebrow}>{app.platform}{app.version ? ` / v${app.version}` : ""}</span><ul className={styles.windowsFeatures}>{app.features.slice(0, 4).map(feature => <li key={feature}><Check size={18} aria-hidden="true" />{feature}</li>)}</ul><Link href={`/support/${app.slug}`} className={styles.exploreLink}>App support <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </article>)}</div>
      </section>
      <div className={`${styles.wrap} ${styles.windowsInvitation}`}><section className={styles.ideaCard} aria-labelledby="windows-ideas-title"><p className={styles.eyebrow}>Help shape what comes next</p><h2 id="windows-ideas-title">What’s missing from your desktop?</h2><p>Tell us about a useful offline tool you wish existed. Your everyday problem could inspire the next Windows app.</p><Link href="/ideas" className={`${styles.button} ${styles.darkButton}`}>Share your app idea <ArrowUpRight size={16} aria-hidden="true" /></Link></section></div>
    </main>
  </CollectionLayout>
}
