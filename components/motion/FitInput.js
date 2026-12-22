import { useRef, useState } from "react"
import { useIsoLayoutEffect } from "@/lib/gsap"
import { lineEm } from "@/lib/type-fit"

// An input that makes room: short text is set wide, longer text condenses to stay on the line,
// and only once it is fully condensed does the size come down. The parent's font-size is the full size.
export default function FitInput({ value, placeholder, className = "", ...props }) {
  const ref = useRef(null)
  const [fit, setFit] = useState({ width: 100, scale: 1 })
  const text = value || placeholder || ""
  useIsoLayoutEffect(() => {
    const element = ref.current
    const measure = () => {
      const styles = getComputedStyle(element)
      const base = parseFloat(getComputedStyle(element.parentElement).fontSize)
      const room = (element.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight)) * 0.97
      const ratio = room / (lineEm(text) * base)
      setFit({ width: Math.round(Math.min(130, Math.max(50, 50 + (ratio - 0.32) / 0.68 * 100))), scale: Math.min(1, ratio / 0.32) })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [text])
  return <input ref={ref} value={value} placeholder={placeholder} className={className} style={{ "--w": fit.width, "--fit": fit.scale.toFixed(3) }} {...props} />
}
