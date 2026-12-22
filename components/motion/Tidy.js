import { useRef } from "react"
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap"

const mess = [[38, 40, -13], [-26, 90, 9], [22, 20, -7], [-44, 70, 14], [30, 100, -10], [-18, 30, 8]]

// Children start knocked about and straighten into their grid as you scroll.
export default function Tidy({ children, className }) {
  const ref = useRef(null)
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.from(ref.current.children, {
        x: index => mess[index % mess.length][0], y: index => mess[index % mess.length][1], rotation: index => mess[index % mess.length][2],
        ease: "power2.out", stagger: 0.12,
        scrollTrigger: { trigger: ref.current, start: "top 95%", end: "top 35%", scrub: 0.15 },
      })
    })
    return () => mm.revert()
  }, [])
  return <div ref={ref} className={className}>{children}</div>
}
