import Head from "next/head"
import Link from "next/link"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import useActivePortfolioSection from "@/hooks/useActivePortfolioSection"
import styles from "@/styles/Portfolio.module.css"

const sections = [
  { id: "work", label: "Work", number: "01" },
  { id: "stack", label: "Stack", number: "02" },
  { id: "about", label: "About", number: "03" },
  { id: "contact", label: "Contact", number: "04" },
]

function ProjectRow({ project, number }) {
  const external = project.href.startsWith("https://")
  return <Link href={project.href} className={styles.projectRow} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
    <span className={styles.projectNumber}>{String(number).padStart(2, "0")}</span>
    <div>{project.image && <img src={project.image.url} alt={project.image.alt} style={{ maxWidth: 140, borderRadius: 12, marginBottom: 12 }} />}<h3>{project.title}</h3><p>{project.description}</p></div>
    <span className={styles.projectType}>{project.type}</span>
    <ArrowUpRight className={styles.projectArrow} size={24} aria-hidden="true" />
    {external && <span className="sr-only"> (opens in a new tab)</span>}
  </Link>
}

export default function PortfolioPage({ content }) {
  const profile = content.portfolio
  const { stack, crafts, webProjects } = profile
  const selectedProjects = [...content.apps.map(app => ({ title: app.name, description: app.shortDescription, href: `/${app.slug}`, type: app.collection === "windows" ? "Windows · Desktop" : "iPhone · Swift" })), ...profile.projects]
  const { activeSection, contentRef } = useActivePortfolioSection(sections)
  return <div className={styles.page} id="portfolio-top">
    <Head><title>{profile.title}</title><meta name="description" content={profile.description} /></Head>
    <a href="#portfolio-content" className={styles.skipLink}>Skip to portfolio content</a>
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-label="About Erik and portfolio navigation">
        <a href="#portfolio-top" className={styles.personalBrand}><span>{profile.initials}</span>{profile.name}</a>
        <div className={styles.profile}>
          <span className={styles.availability}><span aria-hidden="true" />{profile.availability}</span>
          <p className={styles.role}>{profile.role}</p>
          <p className={styles.location}>{profile.location}</p>
        </div>
        <nav className={styles.sectionNav} aria-label="Portfolio sections">{sections.map(section => <a key={section.id} href={`#${section.id}`} className={styles.sectionLink} aria-current={activeSection === section.id ? "location" : undefined}>
          <span className={styles.navNumber}>{section.number}</span><span className={styles.navLabel}>{section.label}</span>
        </a>)}</nav>
        <div className={styles.sidebarFooter}><a href="#contact" className={`${styles.button} ${styles.accentButton}`}>Start a project</a><span>© {new Date().getFullYear()} {profile.name}</span></div>
      </aside>
      <main ref={contentRef} id="portfolio-content" className={styles.content}>
        <section className={`${styles.card} ${styles.intro}`} aria-labelledby="portfolio-title">
          <div className={styles.introCopy}><p className={styles.eyebrow}>Portfolio</p><h1 id="portfolio-title">{profile.headline}</h1><p className={styles.introDescription}>{profile.intro}</p></div>
          <div className={styles.badge} aria-hidden="true"><svg viewBox="0 0 132 132"><defs><path id="portfolio-badge-circle" d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" /></defs><text><textPath href="#portfolio-badge-circle">WEB · APPS · GAMES · DESIGN · </textPath></text></svg><span /></div>
        </section>
        <section id="work" className={`${styles.card} ${styles.section}`} aria-labelledby="work-title">
          <div className={styles.sectionHeading}><h2 id="work-title">Selected work</h2><p>{profile.workIntro}</p></div>
          <div className={styles.projectList}>{selectedProjects.map((project, index) => <ProjectRow key={project.href} project={project} number={index + 1} />)}</div>
          <details className={styles.experiments}><summary>Website experiments<span>{webProjects.length} projects <ChevronDown size={19} aria-hidden="true" /></span></summary><div className={styles.projectList}>{webProjects.map((project, index) => <ProjectRow key={index} number={index + 1} project={project} />)}</div></details>
        </section>
        <section id="stack" className={`${styles.card} ${styles.section} ${styles.stack}`} aria-labelledby="stack-title">
          <p className={styles.eyebrow}>The toolbox</p><h2 id="stack-title">What I build with.</h2>
          <div className={styles.stackList}>{stack.map(group => <div key={group.label} className={styles.stackRow}><h3>{group.label}</h3><ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul></div>)}</div>
        </section>
        <section id="about" className={`${styles.card} ${styles.section}`} aria-labelledby="about-title">
          <p className={styles.eyebrow}>About</p><h2 id="about-title" className={styles.aboutTitle}>{profile.aboutTitle}</h2>
          <div className={styles.crafts}>{crafts.map(craft => <div key={craft.title}><h3>{craft.title}</h3><p>{craft.text}</p></div>)}</div>
          <p className={styles.languages}>{profile.languages}</p>
        </section>
        <section id="contact" className={`${styles.card} ${styles.section} ${styles.contact}`} aria-labelledby="contact-title">
          <p id="contact-title" className={styles.eyebrow}>{profile.contactTitle}</p><a href={`mailto:${profile.email}`} className={styles.mail}>{profile.email}</a>
          <div className={styles.contactLinks}><a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className={`${styles.button} ${styles.darkButton}`}>GitHub <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a><a href={`mailto:${profile.email}`} className={`${styles.button} ${styles.darkButton}`}>Email me <ArrowUpRight size={16} aria-hidden="true" /></a></div>
        </section>
      </main>
    </div>
  </div>
}
