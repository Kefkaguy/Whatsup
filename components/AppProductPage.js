import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowLeftRight, ArrowUpRight, Check, Download, FolderOpen, Plus, ShieldCheck } from "lucide-react"
import Reveal from "@/components/Reveal"
import AppStoreLink from "@/components/AppStoreLink"
import CollectionLayout from "@/components/CollectionLayout"
import { appCollections } from "@/lib/apps"
import styles from "@/styles/Product.module.css"

const themes = {
  forest: { background: "#1b5e3f", color: "#fff" },
  blue: { background: "#316130", color: "#fff" },
  sage: { background: "#d6e5cf", color: "#14171a" },
  pause: { background: "#ffd66b", color: "#14171a" },
  cull: { background: "#1b2a24", color: "#fff" },
}

function Answer({ item }) {
  if (!Array.isArray(item.answer)) return <p>{item.answer}</p>
  const List = item.ordered ? "ol" : "ul"
  return <List>{item.answer.map(line => <li key={line}>{line}</li>)}</List>
}

export default function AppProductPage({ app }) {
  const screenshots = app.screenshots ?? [1, 2, 3]
  const comingSoon = app.status === "coming-soon"
  const theme = app.colors ? { background: app.colors.background, color: app.colors.text } : themes[app.theme] || themes.sage
  const icon = app.iconImage?.url || app.iconPath || `/apps/${app.slug}-icon.jpg`
  const images = screenshots.map(item => typeof item === "number" ? { url: `/apps/${app.slug}-${item}.jpg`, alt: `${app.name} App Store preview ${item}` } : item)
  const hero = app.heroImage || images[0]
  return <CollectionLayout>
    <Head><title>{app.name} | KefCore</title><meta name="description" content={app.shortDescription} /><link rel="canonical" href={`https://www.kefcore.com/${app.slug}`} /></Head>
    <main id="main-content" className={styles.page} style={{ "--app-accent": app.colors?.accent || "#c6f24e" }}>
      <Link href={`${appCollections[app.collection]?.href || "/"}#apps`} className={styles.backLink}><ArrowLeft size={17} aria-hidden="true" />{app.collection === "windows" ? "Back to Windows apps" : "Back to the collection"}</Link>
      <section className={styles.hero} style={{ "--app-background": theme.background, "--app-ink": theme.color, "--app-accent": app.colors?.accent || "#c6f24e" }} aria-labelledby="app-heading">
        <div className={styles.heroTop}><p className={styles.eyebrow}>{app.category} · {app.platform || "Made for iPhone"}</p><div className={styles.appName}><Image src={icon} width={52} height={52} alt={app.iconImage?.alt || ""} priority /><span>{app.name}</span></div></div>
        <div className={styles.heroGrid}>
          <Reveal className={styles.heroCopy}><h1 id="app-heading">{app.headline}</h1><p className={styles.description}>{app.shortDescription}</p><div className={styles.actions}><AppStoreLink app={app} className={styles.downloadButton} /><Link href={`/support/${app.slug}`} className={styles.textLink}>Get support <ArrowUpRight size={18} aria-hidden="true" /></Link></div>{(app.productNote || !comingSoon) && <p className={styles.heroNote}><ShieldCheck size={17} aria-hidden="true" />{app.productNote || "No account needed. Your data stays on your device."}</p>}</Reveal>
          <Reveal className={styles.visual} delay={100}>
            <p className={styles.artLabel}>{app.name} / A closer look</p>
            {app.artworkType === "kefcull" ? <div className={styles.desktopArt}><Image src={icon} alt={app.iconImage?.alt || `${app.name} icon`} width={200} height={200} priority /><h2>A clearer collection.<br /><span>Entirely yours.</span></h2><div className={styles.workflow}>{[[FolderOpen, "Organize"], [ArrowLeftRight, "Review"], [Download, "Export"]].map(([Icon, label]) => <span key={label}><Icon size={20} aria-hidden="true" />{label}</span>)}</div><p>{app.platform} · v{app.version}</p></div> : hero ? <Image className={styles.heroScreenshot} src={hero.url} alt={hero.alt} width={416} height={900} priority sizes="(max-width: 600px) 220px, (max-width: 900px) 260px, 280px" /> : <p>Add artwork to preview this app.</p>}
            <p className={styles.artFootnote}>Thoughtfully made for everyday life.</p>
          </Reveal>
        </div>
      </section>

      <Reveal as="section" className={styles.features} aria-labelledby="features-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Simple tools. Real possibilities.</p><h2 id="features-heading">Everything you need<br />to get going.</h2></div><p>A little less friction.<br />More room for your day.</p></div><div className={styles.featureGrid}>{app.features.map((feature, index) => <div className={styles.feature} key={feature}><span className={styles.featureNumber}>{String(index + 1).padStart(2, "0")}</span><h3>{feature}</h3><Check size={22} aria-hidden="true" /></div>)}</div></Reveal>

      {app.productSections?.length > 0 && <div className={styles.storyGrid}>{app.productSections.map(section => <Reveal as="section" id={section.id} className={styles.story} key={section.id}><p className={styles.eyebrow}>{section.eyebrow}</p><h2>{section.title}</h2><p>{section.text}</p><ul className={styles.featureList}>{section.points.map(point => <li key={point}><Check size={17} aria-hidden="true" />{point}</li>)}</ul></Reveal>)}</div>}

      {images.length > 0 && <Reveal as="section" className={styles.screenshots} aria-labelledby="screenshots-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Inside {app.name}</p><h2 id="screenshots-heading">A closer look<br />at the details.</h2></div><p>Your app, in action.</p></div><div className={styles.screenshotGrid}>{images.map((image, index) => <figure key={image.url + index}><Image src={image.url} alt={image.alt} width={416} height={900} sizes="(max-width: 600px) 70vw, (max-width: 900px) 28vw, 300px" /><figcaption>{String(index + 1).padStart(2, "0")} / {app.name}</figcaption></figure>)}</div></Reveal>}

      <section className={styles.details}>
        <Reveal className={styles.detailCard}>{app.proFeatures?.length > 0 ? <><p className={styles.eyebrow}>Go a little further</p><h2>{app.name} Pro</h2><p>Expanded tools for more insight and customization. Explore the available in-app upgrades in {app.name}.</p><ul className={styles.featureList}>{app.proFeatures.map(feature => <li key={feature}><Check size={17} aria-hidden="true" />{feature}</li>)}</ul></> : <><p className={styles.eyebrow}>{app.detailEyebrow || "On your terms"}</p><h2>{app.detailHeading || "Your wishlist, with room to think."}</h2>{(app.detailHeading ? app.descriptionParagraphs : app.descriptionParagraphs?.slice(1))?.map(text => <p key={text}>{text}</p>)}</>}</Reveal>
        <Reveal className={styles.faq}><p className={styles.eyebrow}>Good to know</p><h2>A few common questions.</h2><div>{app.faq.slice(0, 4).map(item => <details key={item.question}><summary><span>{item.question}</span><span className={styles.plus}><Plus size={18} aria-hidden="true" /></span></summary><div className={styles.answer}><Answer item={item} /></div></details>)}</div><Link href={`/support/${app.slug}`} className={styles.textLink}>More help with {app.name}<ArrowUpRight size={17} aria-hidden="true" /></Link></Reveal>
      </section>

      <Reveal as="section" className={styles.download}><div><p className={styles.eyebrow}>Ready when you are</p><h2>{app.downloadHeading || `Make a little room for ${app.name}.`}</h2><p>{app.downloadDescription || (comingSoon ? "Share it now. Decide later. Coming soon to iPhone." : "Find your next everyday companion on the App Store.")}</p></div><AppStoreLink app={app} className={styles.finalDownload} /></Reveal>
      <nav className={styles.legalLinks} aria-label="App information">{(app.legalLinks || [{ label: "Privacy policy", href: app.privacyPath || "/privacy" }, { label: "Terms", href: "/terms" }, { label: "EULA", href: "/eula" }]).map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<Link href={`/support/${app.slug}`}>App support</Link></nav>
    </main>
  </CollectionLayout>
}
