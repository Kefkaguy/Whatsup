import { useRef } from "react"
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap"

// Type that widens as it is scrolled into view. Renders at its final width without JS.
export default function Stretch({ as: Tag = "span", from = 50, to = 150, start = "top 100%", end = "top 40%", className = "", style, children, ...props }) {
  const ref = useRef(null)
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.fromTo(ref.current, { "--w": from }, { "--w": to, ease: "none", scrollTrigger: { trigger: ref.current, start, end, scrub: 0.15 } })
    })
    return () => mm.revert()
  }, [from, to, start, end])
  return <Tag ref={ref} className={`stretch ${className}`} style={{ "--w": to, ...style }} {...props}>{children}</Tag>
}
