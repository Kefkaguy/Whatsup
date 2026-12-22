import Head from "next/head"
import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import CollectionLayout from "@/components/CollectionLayout"
import ClutterStage from "@/components/motion/ClutterStage"
import AppScenes from "@/components/motion/AppScenes"
import { getCollectionApps } from "@/lib/apps"
import styles from "@/styles/Home.module.css"

export default function WindowsPage({ content }) {
  const windowsApps = getCollectionApps("windows", content.apps)
  return <CollectionLayout>
    <Head><title>Windows apps | KefCore</title><meta name="description" content="Independent Windows apps built with care. Explore KefCull, private offline photo culling, and follow the KefCore Windows collection." /></Head>
    <main id="main-content">
      <ClutterStage collection="windows" catalog={content.apps} headline={"Less friction.\nMore focus."} titleId="windows-title" intro="Thoughtful desktop tools that give you room to do your thing. Built for Windows, with your work and your privacy close to home." notes={["Privacy first", "Offline ready", "Your files stay yours", "Built with care"]} actions={<>
        <a href="#apps" className="btn">See Windows apps <ArrowDown size={18} aria-hidden="true" /></a>
        <Link href="/" className="btn btn-quiet">iPhone apps</Link>
      </>} />
      <section id="apps" aria-labelledby="windows-apps-title">
        <div className={`${styles.wrap} ${styles.featuredHeading}`}><h2 id="windows-apps-title">{"Built for\nyour desktop."}</h2><p>{windowsApps.length} {windowsApps.length === 1 ? "app" : "apps"} in the Windows collection. Small tools, considered details, and more on the way.</p></div>
        <AppScenes apps={windowsApps} />
      </section>
      <div className={`${styles.invitations} ${styles.single}`}><section className={styles.ideaCard} aria-labelledby="windows-ideas-title"><h2 id="windows-ideas-title">What’s missing from your desktop?</h2><p>Tell us about a useful offline tool you wish existed. Your everyday problem could inspire the next Windows app.</p><Link href="/ideas" className="btn">Share your app idea <ArrowUpRight size={18} aria-hidden="true" /></Link></section></div>
    </main>
  </CollectionLayout>
}
