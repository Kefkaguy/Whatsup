import Link from "next/link"
import Image from "next/image"
import styles from "@/styles/Home.module.css"

function HomeBrand() {
  return <Link href="/" className={styles.brand} aria-label="KefCore home"><Image src="/brand/kefcore-icon.png" alt="" width={34} height={34} priority /><span>KefCore</span></Link>
}

export default function CollectionLayout({ children }) {
  return <div className={styles.home}>
    <a href="#main-content" className={styles.skipLink}>Skip to content</a>
    {children}
    <footer className={`${styles.wrap} ${styles.footer}`}><HomeBrand /><nav aria-label="Footer navigation"><Link href="/">iPhone apps</Link><Link href="/windows">Windows apps</Link><Link href="/portfolio">Portfolio</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/eula">EULA</Link><Link href="/data-deletion">Data deletion</Link></nav><p>© 2026 KefCore. Made with care.</p></footer>
  </div>
}
