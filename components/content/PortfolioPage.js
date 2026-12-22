import Head from "next/head"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import ElasticName from "@/components/motion/ElasticName"
import IndexList from "@/components/motion/IndexList"
import Stretch from "@/components/motion/Stretch"
import Tidy from "@/components/motion/Tidy"
import { ScrollTrigger } from "@/lib/gsap"
import { getAppIcon, getAppImages } from "@/lib/app-themes"
import Footer from "@/components/Footer"
import { lineEm } from "@/lib/type-fit"
import styles from "@/styles/Portfolio.module.css"

const toItem = (project, index) => ({ key: `${project.href}-${index}`, title: project.title, text: project.description, note: project.type, href: project.href, image: project.image?.url })

export default function PortfolioPage({ content }) {
  const profile = content.portfolio
  const { stack, crafts, webProjects } = profile
  const work = [
    ...content.apps.map(app => ({ key: app.slug, title: app.name, text: app.headline, note: app.collection === "windows" ? "Windows, desktop" : "iPhone, Swift", href: `/${app.slug}`, icon: getAppIcon(app), image: getAppImages(app)[0]?.url })),
    ...profile.projects.map(toItem),
  ]
  return <div className={styles.page} id="portfolio-top">
    <Head><title>{profile.title}</title><meta name="description" content={profile.description} /></Head>
    <a href="#portfolio-content" className={styles.skipLink}>Skip to portfolio content</a>
    <main id="portfolio-content">
      <section className={styles.hero} aria-labelledby="portfolio-title">
        <div className={styles.name} style={{ "--em": lineEm(profile.name) }}><ElasticName text={profile.name} /></div>
        <div className={styles.heroCopy}>
          <h1 id="portfolio-title">{profile.headline}</h1>
          <div className={styles.heroSide}><p>{profile.intro}</p><p>{profile.location}</p><a href="#contact" className="btn">{profile.availability}</a></div>
        </div>
      </section>
      <section id="work" className={styles.section} aria-labelledby="work-title">
        <div className={styles.heading}><h2 id="work-title">Selected work</h2><p>{profile.workIntro}</p></div>
        <IndexList items={work} />
        <details className={styles.experiments} onToggle={() => ScrollTrigger.refresh()}><summary>Website experiments<span>{webProjects.length} projects <ChevronDown size={22} aria-hidden="true" /></span></summary><IndexList items={webProjects.map(toItem)} /></details>
      </section>
      <section id="about" className={`${styles.section} ${styles.about}`} aria-labelledby="about-title">
        <h2 id="about-title">{profile.aboutTitle}</h2>
        <Tidy className={styles.crafts}>{crafts.map(craft => <div key={craft.title}><h3>{craft.title}</h3><p>{craft.text}</p></div>)}</Tidy>
        <p className={styles.languages}>{profile.languages}</p>
      </section>
      <section id="stack" className={`${styles.section} ${styles.stack}`} aria-labelledby="stack-title">
        <h2 id="stack-title">What I build with</h2>
        <div className={styles.stackList}>{stack.map(group => <div key={group.label}><h3>{group.label}</h3><ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul></div>)}</div>
      </section>
      <section id="contact" className={styles.contact} aria-labelledby="contact-title">
        <h2 id="contact-title">{profile.contactTitle}</h2>
        <a href={`mailto:${profile.email}`} className={styles.mail} style={{ "--em": lineEm(profile.email) }}><Stretch from={50} to={104} start="top 100%" end="top 55%">{profile.email}</Stretch></a>
        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">GitHub <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
      </section>
    </main>
    <Footer />
  </div>
}
