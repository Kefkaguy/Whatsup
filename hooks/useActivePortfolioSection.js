import { useEffect, useRef, useState } from "react"

export default function useActivePortfolioSection(sections) {
  const [activeSection, setActiveSection] = useState(sections[0].id)
  const contentRef = useRef(null)

  useEffect(() => {
    let frame = null
    const update = () => {
      frame = null
      const marker = Math.max(window.innerWidth <= 980 ? 220 : 168, window.innerHeight * 0.35)
      let current = sections[0].id
      for (const section of sections) {
        const element = document.getElementById(section.id)
        if (element && element.getBoundingClientRect().top <= marker) current = section.id
      }
      // Short final sections cannot always reach the activation line.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1].id
      setActiveSection(current)
    }
    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(update)
    }
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)
    window.addEventListener("hashchange", scheduleUpdate)
    const observer = new ResizeObserver(scheduleUpdate)
    if (contentRef.current) observer.observe(contentRef.current)
    scheduleUpdate()
    return () => {
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      window.removeEventListener("hashchange", scheduleUpdate)
      observer.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [sections])

  return { activeSection, contentRef }
}
