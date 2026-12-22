import Footer from "@/components/Footer"
import styles from "@/styles/Home.module.css"

export default function CollectionLayout({ children }) {
  return <div className={styles.home}>
    <a href="#main-content" className={styles.skipLink}>Skip to content</a>
    {children}
    <Footer />
  </div>
}
