import { useRef } from "react"
import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowUpRight, Plus } from "lucide-react"
import Reveal from "@/components/Reveal"
import AppStoreLink from "@/components/AppStoreLink"
import CollectionLayout from "@/components/CollectionLayout"
import PosterRow from "@/components/motion/PosterRow"
import Stretch from "@/components/motion/Stretch"
import Tidy from "@/components/motion/Tidy"
import { messyPosters, messyWindows } from "@/components/motion/AppScenes"
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap"
import { appCollections } from "@/lib/apps"
import { getAppIcon, getAppImages, getAppTheme, isDark, themeVars } from "@/lib/app-themes"
import { lineEm } from "@/lib/type-fit"
import styles from "@/styles/Product.module.css"

function Answer({ item }) {
  if (!Array.isArray(item.answer)) return <p>{item.answer}</p>
  const List = item.ordered ? "ol" : "ul"
  return <List>{item.answer.map(line => <li key={line}>{line}</li>)}</List>
}

export default function AppProductPage({ app }) {
  const hero = useRef(null)
  const windows = app.collection === "windows"
  const comingSoon = app.status === "coming-soon"
  const theme = getAppTheme(app)
  const icon = getAppIcon(app)
  const images = getAppImages(app)
  const heroImages = app.heroImage ? [app.heroImage, ...images.filter(image => image.url !== app.heroImage.url)] : images
  const pro = app.proFeatures?.length > 0

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const posters = hero.current.querySelectorAll("[data-poster]")
      const emblem = hero.current.querySelector("[data-emblem]")
      if (posters.length) gsap.from(posters, { ...(windows ? messyWindows : messyPosters), duration: 1.3, ease: "back.out(1.2)", stagger: 0.07, delay: 0.35 })
      if (emblem) gsap.from(emblem, { rotation: -200, scale: 0.5, duration: 1.5, ease: "back.out(1.2)", delay: 0.2 })
    })
    return () => mm.revert()
  }, [app.slug, windows])

  return <CollectionLayout>
    <Head><title>{`${app.name} | KefCore`}</title><meta name="description" content={app.shortDescription} /><link rel="canonical" href={`https://www.kefcore.com/${app.slug}`} /></Head>
    <main id="main-content" className={styles.page} data-nav={isDark(theme.background) ? "light" : undefined} style={themeVars(theme)}>
      <section ref={hero} className={styles.hero} aria-labelledby="app-heading">
        <Link href={`${appCollections[app.collection]?.href || "/"}#apps`} className={styles.backLink}><ArrowLeft size={18} aria-hidden="true" />{windows ? "All Windows apps" : "All iPhone apps"}</Link>
        <h1 id="app-heading" className={styles.name} style={{ "--em": Math.max(lineEm(app.name), 5) }}>{app.name}</h1>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <div className={styles.meta}><Image src={icon} width={64} height={64} alt={app.iconImage?.alt || ""} priority /><span>{app.category}<br />{app.platform || "iPhone"}{app.version ? `, v${app.version}` : ""}</span></div>
            <p className={styles.headline}>{app.headline}</p>
            <p className={styles.description}>{app.shortDescription}</p>
            <div className={styles.actions}><AppStoreLink app={app} className={styles.downloadButton} /><Link href={`/support/${app.slug}`} className="line-link">Get support</Link></div>
            {(app.productNote || !comingSoon) && <p className={styles.heroNote}>{app.productNote || "No account needed. Your data stays on your device."}</p>}
          </div>
          <PosterRow images={heroImages} icon={icon} name={app.name} wide={windows} priority />
        </div>
      </section>

      <section className={styles.features} aria-labelledby="features-heading">
        <h2 id="features-heading">What it does</h2>
        <ul>{app.features.map(feature => <Stretch as="li" key={feature} from={50} to={82} start="top 100%" end="top 62%">{feature}</Stretch>)}</ul>
      </section>

      {app.productSections?.length > 0 && <div className={styles.stories}>{app.productSections.map(section => <section id={section.id} className={styles.story} key={section.id}><h2>{section.title}</h2><Reveal><p>{section.text}</p><ul className={styles.featureList}>{section.points.map(point => <li key={point}>{point}</li>)}</ul></Reveal></section>)}</div>}

      {images.length > 0 && <section className={styles.screenshots} aria-labelledby="screenshots-heading"><h2 id="screenshots-heading">Inside {app.name}</h2><Tidy className={`${styles.screenshotGrid} ${windows ? styles.desktopShots : ""}`}>{images.map((image, index) => <Image key={image.url + index} src={image.url} alt={image.alt} width={windows ? 1920 : 600} height={windows ? 1200 : 1300} sizes={windows ? "95vw" : "(max-width: 700px) 80vw, 31vw"} />)}</Tidy></section>}

      <section className={styles.details}>
        <div className={styles.detailCard}>{pro ? <><h2>{app.name} Pro</h2><p>Expanded tools for more insight and customization. Explore the available in-app upgrades in {app.name}.</p><ul className={styles.featureList}>{app.proFeatures.map(feature => <li key={feature}>{feature}</li>)}</ul></> : <><h2>{app.detailHeading || "Your wishlist, with room to think."}</h2>{(app.detailHeading ? app.descriptionParagraphs : app.descriptionParagraphs?.slice(1))?.map(text => <p key={text}>{text}</p>)}</>}</div>
        <div className={styles.faq}><h2>Common questions</h2><div>{app.faq.slice(0, 4).map(item => <details key={item.question}><summary><span>{item.question}</span><Plus className={styles.plus} size={24} aria-hidden="true" /></summary><div className={styles.answer}><Answer item={item} /></div></details>)}</div><Link href={`/support/${app.slug}`} className="line-link">More help with {app.name}</Link></div>
      </section>

      <section className={styles.download}><div><h2>{app.downloadHeading || `Make a little room for ${app.name}.`}</h2><p>{app.downloadDescription || (comingSoon ? "Share it now. Decide later. Coming soon to iPhone." : "Find your next everyday companion on the App Store.")}</p></div><AppStoreLink app={app} className={styles.downloadButton} /></section>
      <nav className={styles.legalLinks} aria-label="App information">{(app.legalLinks || [{ label: "Privacy policy", href: app.privacyPath || "/privacy" }, { label: "Terms", href: "/terms" }, { label: "EULA", href: "/eula" }]).map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<Link href={`/support/${app.slug}`}>App support</Link></nav>
    </main>
  </CollectionLayout>
}
