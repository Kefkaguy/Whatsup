import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/router"
import { ArrowUpRight, Menu, X } from "lucide-react"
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
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()
  const menuButton = useRef(null)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  useEffect(() => {
    setIsOpen(false)
  }, [router.asPath])
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [isOpen])
  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.navbar}>
        <Link href="/" className={styles.brand} aria-label="KefCore home">
          <Image
            src="/brand/kefcore-icon.png"
            alt=""
            width={34}
            height={34}
            priority
          />
          <span>KefCore</span>
        </Link>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                router.asPath === link.href
                  ? "page"
                  : link.href !== "/" && router.asPath.split(/[?#]/)[0].startsWith(`${link.href}/`)
                    ? "location"
                    : undefined
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <a href="mailto:hello@kefcore.com" className={styles.contact}>
            Let’s talk
          </a>
          <button
            ref={menuButton}
            className={styles.menuToggle}
            type="button"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {isOpen && (
        <nav
          id="mobile-navigation"
          className={styles.mobileNav}
          aria-label="Mobile navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                router.asPath === link.href
                  ? "page"
                  : link.href !== "/" && router.asPath.split(/[?#]/)[0].startsWith(`${link.href}/`)
                    ? "location"
                    : undefined
              }
              onClick={() => setIsOpen(false)}
            >
              {link.label}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
