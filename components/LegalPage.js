import Head from "next/head"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, FileText, Trash2 } from "lucide-react"
import Reveal from "@/components/Reveal"
import CollectionLayout from "@/components/CollectionLayout"
import styles from "@/styles/Legal.module.css"

const documents = [
  { href: "/privacy", title: "Privacy Policy" },
  { href: "/terms", title: "Terms of Service" },
  { href: "/data-deletion", title: "Data Deletion Request" },
  { href: "/eula", title: "EULA" },
]

export default function LegalPage({ title, children }) {
  const document = documents.find(item => item.title === title)
  const deletion = title === "Data Deletion Request"
  const Icon = deletion ? Trash2 : FileText
  return <CollectionLayout>
    <Head><title>{title} | KefCore</title><meta name="description" content={`${title} for KefCore apps. Read the details and contact us with questions.`} />{document && <link rel="canonical" href={`https://www.kefcore.com${document.href}`} />}</Head>
    <main id="main-content" className={styles.page}>
      <Link href="/support" className={styles.backLink}><ArrowLeft size={17} aria-hidden="true" />Support center</Link>
      <Reveal as="section" className={styles.documentHero}>
        <div><p className={styles.eyebrow}>KefCore / {deletion ? "Your data" : "The details"}</p><h1>{title}</h1></div>
        <div className={styles.documentIcon} aria-hidden="true"><Icon size={72} strokeWidth={1.5} /><span>{deletion ? "Your data. Your control." : "Clear words. Thoughtful apps."}</span></div>
      </Reveal>
      <div className={styles.layout}>
        <aside className={styles.sidebar}><p className={styles.eyebrow}>Good to know</p><nav aria-label="Legal documents">{documents.map(item => <Link key={item.href} href={item.href} aria-current={item.title === title ? "page" : undefined}>{item.title}<ArrowUpRight size={16} aria-hidden="true" /></Link>)}</nav></aside>
        <Reveal as="section" className={`${styles.section} ${styles.documentBody}`} aria-label={title}><p className={styles.eyebrow}>Made with care</p><div className={styles.content}>{children}</div></Reveal>
      </div>
      <Reveal as="section" className={styles.contactPanel}><div><p className={styles.eyebrow}>A human on the other end</p><h2>Let’s make it clear.</h2><p>Have a question? Include the app name and a short description so we can help.</p></div><a href={`mailto:support@kefcore.com?subject=${encodeURIComponent(title)}`}>support@kefcore.com<ArrowUpRight size={20} aria-hidden="true" /></a></Reveal>
    </main>
  </CollectionLayout>
}
