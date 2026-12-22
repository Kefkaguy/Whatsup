import { useRef } from "react"
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap"

// Letters share one fixed line: the ones near the cursor take room, the rest give it up.
export default function ElasticName({ text, className = "" }) {
  const ref = useRef(null)
  const letters = [...text]
  useIsoLayoutEffect(() => {
    const element = ref.current
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const spans = [...element.children]
      const count = spans.length
      const state = { at: -0.3, pull: 1 }
      const draw = () => {
        const bumps = spans.map((_, index) => Math.exp(-(((index + 0.5) / count - state.at) ** 2) / 0.03))
        const mean = bumps.reduce((sum, bump) => sum + bump, 0) / count
        // Pick the resting width that keeps the whole line at an average of 100.
        const rest = Math.max(50, (100 - 150 * mean) / (1 - mean))
        spans.forEach((span, index) => span.style.setProperty("--w", (100 + (rest + (150 - rest) * bumps[index] - 100) * state.pull).toFixed(1)))
      }
      const intro = gsap.to(state, { at: 1.3, duration: 2, ease: "power1.inOut", onUpdate: draw, delay: 0.1 })
      const at = gsap.quickTo(state, "at", { duration: 0.5, ease: "power3", onUpdate: draw })
      const pull = gsap.quickTo(state, "pull", { duration: 0.7, ease: "power3", onUpdate: draw })
      const move = event => {
        if (event.pointerType !== "mouse") return
        if (intro.isActive()) return
        const rect = element.getBoundingClientRect()
        at((event.clientX - rect.left) / rect.width)
        pull(1)
      }
      const leave = () => { if (!intro.isActive()) pull(0) }
      element.addEventListener("pointermove", move)
      element.addEventListener("pointerleave", leave)
      return () => {
        element.removeEventListener("pointermove", move)
        element.removeEventListener("pointerleave", leave)
        spans.forEach(span => span.style.removeProperty("--w"))
      }
    })
    return () => mm.revert()
  }, [text])
  return <span className={className}><span className="sr-only">{text}</span><span ref={ref} aria-hidden="true" style={{ display: "block", whiteSpace: "pre" }}>{letters.map((letter, index) => <span key={index} className="stretch" style={{ display: "inline-block" }}>{letter}</span>)}</span></span>
}
