import Head from "next/head"
import Link from "next/link"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { apps } from "@/lib/apps"
import { webProjects } from "@/lib/portfolio"
import useActivePortfolioSection from "@/hooks/useActivePortfolioSection"
import styles from "@/styles/Portfolio.module.css"

const sections = [
  { id: "work", label: "Work", number: "01" },
  { id: "stack", label: "Stack", number: "02" },
  { id: "about", label: "About", number: "03" },
  { id: "contact", label: "Contact", number: "04" },
]
const stack = [
  { label: "Languages", tools: ["JavaScript", "TypeScript", "Bash / Shell", "SQL", "HTML", "CSS"] },
  { label: "Frontend", tools: ["React", "Next.js", "Tailwind CSS"] },
  { label: "Backend and data", tools: ["MongoDB", "MySQL", "PostgreSQL", "SQLite", "Firebase", "Supabase"] },
  { label: "Runtime", tools: ["Node.js", "npm"] },
  { label: "DevOps", tools: ["Git", "GitHub", "GitLab", "Docker"] },
  { label: "Systems and servers", tools: ["Linux", "Ubuntu", "Windows", "macOS", "Apache", "Nginx"] },
  { label: "API and testing", tools: ["Postman"] },
  { label: "Editors", tools: ["Visual Studio Code", "Visual Studio", "PyCharm"] },
]
const projectDescriptions = {
  boxspot: "Searchable storage with digital boxes and QR labels.",
  liftcore: "Workouts, recovery and daily habits in one place.",
  petcare: "Medications, reminders and health logs for pets.",
  spendpause: "A wishlist with time to pause, think and decide.",
  kefcull: "Local AI photo grouping with swipe-to-keep review.",
}
const selectedProjects = [
  ...apps.map(app => ({ title: app.name, description: projectDescriptions[app.slug] || app.shortDescription, href: `/${app.slug}`, type: app.collection === "windows" ? "Windows · Desktop" : "iPhone · Swift" })),
  { title: "KefTrade", description: "A research and simulation platform for trading ideas.", href: "https://github.com/Kefkaguy/KefTrade", type: "Python · FastAPI · PostgreSQL" },
  { title: "KefCore website", description: "The studio site, with a featured shelf and an all-apps directory.", href: "/", type: "Next.js · Tailwind CSS" },
]
const crafts = [
  { title: "Web", text: "Fast, clean sites and web apps with React and Next.js." },
  { title: "Apps", text: "Native iPhone apps in Swift that are simple and private." },
  { title: "Games", text: "Roblox games scripted in Luau." },
  { title: "Design", text: "Interfaces and visuals in Figma, Photoshop and Canva." },
]

function ProjectRow({ project, number }) {
  const external = project.href.startsWith("https://")
  return <Link href={project.href} className={styles.projectRow} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
    <span className={styles.projectNumber}>{String(number).padStart(2, "0")}</span>
    <div><h3>{project.title}</h3><p>{project.description}</p></div>
    <span className={styles.projectType}>{project.type}</span>
    <ArrowUpRight className={styles.projectArrow} size={24} aria-hidden="true" />
    {external && <span className="sr-only"> (opens in a new tab)</span>}
  </Link>
}

export default function PortfolioPage() {
  const { activeSection, contentRef } = useActivePortfolioSection(sections)
  return <div className={styles.page} id="portfolio-top">
    <Head><title>Erik Gaboyan | Developer & designer</title><meta name="description" content="Erik Gaboyan: web developer, app developer and designer in Glendale, California. Websites, private iPhone apps and Roblox games. Open to freelance work." /></Head>
    <a href="#portfolio-content" className={styles.skipLink}>Skip to portfolio content</a>
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-label="About Erik and portfolio navigation">
        <a href="#portfolio-top" className={styles.personalBrand}><span>eg</span>Erik Gaboyan</a>
        <div className={styles.profile}>
          <span className={styles.availability}><span aria-hidden="true" />Open to freelance work</span>
          <p className={styles.role}>Web developer, app developer and designer.</p>
          <p className={styles.location}>Based in Glendale, CA. Building websites, iPhone apps and Roblox games.</p>
        </div>
        <nav className={styles.sectionNav} aria-label="Portfolio sections">{sections.map(section => <a key={section.id} href={`#${section.id}`} className={styles.sectionLink} aria-current={activeSection === section.id ? "location" : undefined}>
          <span className={styles.navNumber}>{section.number}</span><span className={styles.navLabel}>{section.label}</span>
        </a>)}</nav>
        <div className={styles.sidebarFooter}><a href="#contact" className={`${styles.button} ${styles.accentButton}`}>Start a project</a><span>© 2026 Erik Gaboyan</span></div>
      </aside>
      <main ref={contentRef} id="portfolio-content" className={styles.content}>
        <section className={`${styles.card} ${styles.intro}`} aria-labelledby="portfolio-title">
          <div className={styles.introCopy}><p className={styles.eyebrow}>Portfolio 2026</p><h1 id="portfolio-title">I make <span className={styles.highlight}>useful little things</span> that look and feel good.</h1><p className={styles.introDescription}>From clean full-stack websites to simple, private iPhone apps. I handle the design and the code, so the whole thing feels like one idea.</p></div>
          <div className={styles.badge} aria-hidden="true"><svg viewBox="0 0 132 132"><defs><path id="portfolio-badge-circle" d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" /></defs><text><textPath href="#portfolio-badge-circle">WEB · APPS · GAMES · DESIGN · </textPath></text></svg><span /></div>
        </section>
        <section id="work" className={`${styles.card} ${styles.section}`} aria-labelledby="work-title">
          <div className={styles.sectionHeading}><h2 id="work-title">Selected work</h2><p>Mostly built under my studio, KefCore.</p></div>
          <div className={styles.projectList}>{selectedProjects.map((project, index) => <ProjectRow key={project.href} project={project} number={index + 1} />)}</div>
          <details className={styles.experiments}><summary>Website experiments<span>{webProjects.length} projects <ChevronDown size={19} aria-hidden="true" /></span></summary><div className={styles.projectList}>{webProjects.map((project, index) => <ProjectRow key={project.id} number={index + 1} project={{ title: project.title, description: project.description, href: project.url, type: project.kind }} />)}</div></details>
        </section>
        <section id="stack" className={`${styles.card} ${styles.section} ${styles.stack}`} aria-labelledby="stack-title">
          <p className={styles.eyebrow}>The toolbox</p><h2 id="stack-title">What I build with.</h2>
          <div className={styles.stackList}>{stack.map(group => <div key={group.label} className={styles.stackRow}><h3>{group.label}</h3><ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul></div>)}</div>
        </section>
        <section id="about" className={`${styles.card} ${styles.section}`} aria-labelledby="about-title">
          <p className={styles.eyebrow}>About</p><h2 id="about-title" className={styles.aboutTitle}>One person, four crafts.</h2>
          <div className={styles.crafts}>{crafts.map(craft => <div key={craft.title}><h3>{craft.title}</h3><p>{craft.text}</p></div>)}</div>
          <p className={styles.languages}>I speak English, Russian and Armenian.</p>
        </section>
        <section id="contact" className={`${styles.card} ${styles.section} ${styles.contact}`} aria-labelledby="contact-title">
          <p id="contact-title" className={styles.eyebrow}>Have a project in mind?</p><a href="mailto:hello@kefcore.com" className={styles.mail}>hello@kefcore.com</a>
          <div className={styles.contactLinks}><a href="https://github.com/Kefkaguy" target="_blank" rel="noopener noreferrer" className={`${styles.button} ${styles.darkButton}`}>GitHub <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a><a href="mailto:hello@kefcore.com" className={`${styles.button} ${styles.darkButton}`}>Email me <ArrowUpRight size={16} aria-hidden="true" /></a></div>
        </section>
      </main>
    </div>
  </div>
}
