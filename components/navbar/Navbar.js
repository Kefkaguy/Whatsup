import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/router"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import styles from "./Navbar.module.css"

const links = [
  { label: "iPhone apps", href: "/" },
  { label: "Windows apps", href: "/windows" },
  { label: "App ideas", href: "/ideas" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Support", href: "/support" },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState("top")
  const router = useRouter()
  const menuButton = useRef(null)
  const still = useReducedMotion()
  const path = router.asPath.split(/[?#]/)[0]
  const current = href => path === href ? "page" : href !== "/" && path.startsWith(`${href}/`) ? "location" : undefined

  // Out of the way while reading down, back as soon as you scroll up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 24) setMode("top")
      else if (Math.abs(y - last) < 6) return
      else setMode(y > last ? "away" : "back")
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  useEffect(() => { setIsOpen(false) }, [router.asPath])
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = event => {
      if (event.key === "Escape") { setIsOpen(false); menuButton.current?.focus() }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  return <header className={`${styles.header} ${styles[mode] || ""} ${isOpen ? styles.open : ""}`}>
    <div className={styles.navbar}>
      <Link href="/" className={styles.brand} aria-label="KefCore home"><span className={styles.brandIcon}><Image src="/brand/kefcore-icon.png" alt="" width={76} height={76} priority /></span><span>KefCore</span></Link>
      <nav className={styles.desktopNav} aria-label="Main navigation">{links.map(link => <Link key={link.href} href={link.href} aria-current={current(link.href)}>{link.label}</Link>)}</nav>
      <a href="mailto:hello@kefcore.com" className={styles.contact}>Let’s talk</a>
      <button ref={menuButton} className={styles.menuToggle} type="button" aria-expanded={isOpen} aria-controls="mobile-navigation" onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Close" : "Menu"}</button>
    </div>
    <AnimatePresence>{isOpen && <motion.nav id="mobile-navigation" className={styles.mobileNav} aria-label="Mobile navigation" initial={still ? false : { clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={still ? {} : { clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.5, ease: [0.7, 0, 0.15, 1] }}>
      {links.map((link, index) => <motion.div key={link.href} initial={still ? false : { y: 40, rotate: index % 2 ? 5 : -5 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.12 + index * 0.05 }}><Link href={link.href} aria-current={current(link.href)} onClick={() => setIsOpen(false)}>{link.label}</Link></motion.div>)}
      <a href="mailto:hello@kefcore.com" className={styles.mobileMail}>hello@kefcore.com</a>
    </motion.nav>}</AnimatePresence>
  </header>
}
