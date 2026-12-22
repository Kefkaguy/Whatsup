import Link from "next/link"
import Stretch from "@/components/motion/Stretch"
import styles from "./Footer.module.css"

const groups = [
  [["iPhone apps", "/"], ["Windows apps", "/windows"], ["App ideas", "/ideas"], ["Portfolio", "/portfolio"], ["Support", "/support"]],
  [["Privacy", "/privacy"], ["Terms", "/terms"], ["EULA", "/eula"], ["Data deletion", "/data-deletion"]],
]

export default function Footer() {
  return <footer className={styles.footer}>
    <div className={styles.top}>
      <a href="mailto:hello@kefcore.com" className={styles.mail}>hello@kefcore.com</a>
      <nav aria-label="Footer navigation">{groups.map((links, index) => <ul key={index}>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>)}</nav>
    </div>
    <Stretch as="p" from={50} to={150} start="top 100%" end="bottom 100%" className={styles.wordmark} aria-hidden="true">KefCore</Stretch>
    <p className={styles.legal}>© 2026 KefCore. Made with care.</p>
  </footer>
}
