import { useEffect, useRef } from "react"
import { useRouter } from "next/router"
import { gsap, ScrollTrigger, MOTION_OK } from "@/lib/gsap"
import styles from "./SiteMotion.module.css"

const CELLS = 40

// In-page anchors (wheel and touch scrolling stay native) and the tile cover between pages.
export default function SiteMotion() {
  const cover = useRef(null)
  const router = useRouter()
  const routerRef = useRef(router)
  routerRef.current = router

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const cells = cover.current.children
      const stagger = { each: 0.012, from: "random" }
      let covered = false
      const hide = () => {
        gsap.killTweensOf(cells)
        gsap.set(cells, { scale: 0 })
        cover.current.style.visibility = "hidden"
        covered = false
      }
      const lift = () => {
        if (!covered) return
        gsap.to(cells, { scale: 0, borderRadius: "28%", duration: 0.45, ease: "power3.in", stagger, onComplete: hide })
      }
      const go = href => {
        covered = true
        cover.current.style.visibility = "visible"
        gsap.fromTo(cells, { scale: 0, borderRadius: "28%" }, {
          scale: 1.03, borderRadius: "0%", duration: 0.4, ease: "power3.out", stagger,
          onComplete: () => { routerRef.current.push(href).catch(lift) },
        })
      }

      const onClick = event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const link = event.target.closest?.("a[href]")
        if (!link || link.target === "_blank" || link.hasAttribute("download")) return
        const url = new URL(link.href, location.href)
        if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return
        if (url.pathname === location.pathname && url.search === location.search) {
          const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null
          // Skip links keep the browser's native jump and focus behaviour.
          if (target?.tagName === "MAIN" || (url.hash && !target)) return
          event.preventDefault()
          if (target) target.scrollIntoView({ behavior: "smooth" })
          else window.scrollTo({ top: 0, behavior: "smooth" })
          if (target) {
            const as = url.pathname + url.search + url.hash
            history.pushState({ ...history.state, as, url: as }, "", as)
            if (!target.hasAttribute("tabindex")) target.tabIndex = -1
            target.focus({ preventScroll: true })
          }
          return
        }
        event.preventDefault()
        if (!covered) go(url.pathname + url.search + url.hash)
      }
      const onDone = () => {
        ScrollTrigger.refresh()
        lift()
      }
      document.addEventListener("click", onClick, true)
      const { events } = routerRef.current
      events.on("routeChangeComplete", onDone)
      events.on("routeChangeError", lift)
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
      return () => {
        document.removeEventListener("click", onClick, true)
        events.off("routeChangeComplete", onDone)
        events.off("routeChangeError", lift)
        hide()
      }
    })
    return () => mm.revert()
  }, [])

  return <div ref={cover} className={styles.cover} aria-hidden="true">{Array.from({ length: CELLS }, (_, index) => <span key={index} />)}</div>
}
