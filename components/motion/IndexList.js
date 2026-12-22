import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import styles from "./IndexList.module.css"

// items: { key, title, text, note, href, icon, image }
export default function IndexList({ items, children }) {
  const [active, setActive] = useState(null)
  const still = useReducedMotion()
  const x = useMotionValue(0), y = useMotionValue(0)
  const spring = { stiffness: 260, damping: 28, mass: 0.6 }
  const sx = useSpring(x, spring), sy = useSpring(y, spring)
  const image = items.find(item => item.key === active)?.image

  function follow(event) {
    if (event.pointerType !== "mouse") return
    x.set(event.clientX)
    y.set(Math.min(Math.max(event.clientY, 210), window.innerHeight - 210))
  }
  function enter(event, key) {
    if (event.pointerType !== "mouse") return
    if (!image) { follow(event); sx.jump(x.get()); sy.jump(y.get()) }
    setActive(key)
  }

  return <div className={styles.list} onPointerMove={follow} onPointerLeave={() => setActive(null)}>
    <AnimatePresence initial={false} mode="popLayout">{items.map(item => {
      const external = /^https?:/.test(item.href)
      return <motion.div key={item.key} layout={!still} initial={still ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
        <Link href={item.href} className={styles.row} onPointerEnter={event => enter(event, item.key)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {item.icon && <Image src={item.icon} alt="" width={72} height={72} className={styles.icon} />}
          <span className={styles.title}>{item.title}</span>
          <span className={styles.text}>{item.text}{item.note && <small>{item.note}</small>}</span>
          <ArrowUpRight className={styles.arrow} size={28} aria-hidden="true" />
          {external && <span className="sr-only"> (opens in a new tab)</span>}
        </Link>
      </motion.div>
    })}</AnimatePresence>
    {children}
    <motion.div className={styles.preview} style={{ x: sx, y: sy }} aria-hidden="true">
      <AnimatePresence>{image && <motion.div key={image} className={styles.card} initial={{ scale: still ? 1 : 0.6, rotate: still ? 0 : -14, opacity: 0 }} animate={{ scale: 1, rotate: still ? 0 : 5, opacity: 1 }} exit={{ scale: still ? 1 : 0.8, rotate: still ? 0 : 12, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}><Image src={image} alt="" width={230} height={498} /></motion.div>}</AnimatePresence>
    </motion.div>
  </div>
}
