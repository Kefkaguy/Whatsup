import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { getCollectionProgress } from "@/lib/apps"
import { getAppIcon } from "@/lib/app-themes"
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap"
import { lineEm } from "@/lib/type-fit"
import styles from "./ClutterStage.module.css"

const colors = ["var(--tomato)", "var(--sun)", "var(--cobalt)", "var(--pink)", "var(--leaf)", "#ffffff"]
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

// Tiles live in the goal grid. Physics only offsets them into a pile on the hero floor,
// so without JS or with reduced motion the page is simply the tidy version.
function runClutter(Matter, root) {
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter
  const hero = root.querySelector("[data-hero]")
  const tiles = [...root.querySelectorAll("[data-tile]")]
  const count = tiles.length
  const drift = tiles.map((_, index) => ({ delay: ((index * 37) % count) / count * 0.45, swing: ((index * 53) % 17 - 8) * 14 }))
  const progress = { p: 0 }
  let engine, bodies, slots, width, floor, size, scale, trigger
  let grabbed = null, dragged = false, lastP = -1, budget = 0, onScreen = true

  function build(settled) {
    if (engine) { Composite.clear(engine.world, false); Engine.clear(engine) }
    width = root.clientWidth
    floor = hero.offsetHeight
    const slot = tiles[0].offsetWidth
    size = width < 700 ? 42 : clamp(width * 0.05, 46, 84)
    scale = size / slot
    slots = tiles.map(tile => ({ x: tile.offsetLeft + slot / 2, y: tile.offsetTop + slot / 2 }))
    engine = Engine.create({ enableSleeping: true })
    const solid = { isStatic: true, friction: 0.6 }
    bodies = tiles.map((_, index) => Bodies.rectangle(
      size + Math.random() * (width - size * 2), -size - (count - index) * size * 0.55, size, size,
      { chamfer: { radius: size * 0.26 }, restitution: 0.28, friction: 0.5, frictionAir: 0.01, angle: (Math.random() - 0.5) * 3 }
    ))
    Composite.add(engine.world, [
      Bodies.rectangle(width / 2, floor + 200, width + 1600, 400, solid),
      Bodies.rectangle(-200, 0, 400, 12000, solid),
      Bodies.rectangle(width + 200, 0, 400, 12000, solid),
      ...bodies,
    ])
    if (settled) for (let step = 0; step < 260; step++) Engine.update(engine, 1000 / 60)
    lastP = -1
  }

  function draw() {
    const { p } = progress
    for (let index = 0; index < count; index++) {
      const body = bodies[index], slot = slots[index], { delay, swing } = drift[index]
      const t = ease(clamp((p - delay) / 0.55, 0, 1))
      const angle = Math.atan2(Math.sin(body.angle), Math.cos(body.angle))
      const x = lerp(body.position.x, slot.x, t) + Math.sin(Math.PI * t) * swing - slot.x
      const y = lerp(body.position.y, slot.y, t) - slot.y
      tiles[index].style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(angle * (1 - t)).toFixed(4)}rad) scale(${lerp(scale, 1, t).toFixed(4)})`
      if (p !== lastP) tiles[index].style.setProperty("--tidy", t.toFixed(3))
    }
    lastP = p
  }

  function tick(_, delta) {
    if (!onScreen) return
    const { p } = progress
    const loose = p < 0.01
    if (loose && !bodies.every(body => body.isSleeping)) {
      budget = Math.min(budget + delta, 50)
      while (budget >= 1000 / 60) { Engine.update(engine, 1000 / 60); budget -= 1000 / 60 }
      for (const body of bodies) {
        if (body.position.y > floor + 100 || body.position.x < -100 || body.position.x > width + 100) {
          Body.setPosition(body, { x: width / 2, y: -size })
          Body.setVelocity(body, { x: 0, y: 0 })
        }
      }
      draw()
    } else if (p !== lastP) draw()
  }

  const wake = () => bodies.forEach(body => Sleeping.set(body, false))
  const point = event => { const rect = root.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top } }
  function push(at, vx, vy, reach) {
    for (const body of bodies) {
      const force = 1 - Math.hypot(body.position.x - at.x, body.position.y - at.y) / reach
      if (force <= 0) continue
      Sleeping.set(body, false)
      Body.setVelocity(body, { x: clamp(body.velocity.x + vx * force, -16, 16), y: clamp(body.velocity.y + vy * force, -16, 16) })
    }
  }
  function onDown(event) {
    dragged = false
    if (progress.p >= 0.01 || event.button !== 0) return
    const index = tiles.indexOf(event.target.closest("[data-tile]"))
    if (index < 0) return
    const at = point(event)
    if (event.pointerType !== "mouse") { wake(); push(at, 0, -13, size * 2.2); return }
    event.preventDefault()
    wake()
    const constraint = Constraint.create({ pointA: at, bodyB: bodies[index], pointB: { x: at.x - bodies[index].position.x, y: at.y - bodies[index].position.y }, stiffness: 0.12, damping: 0.08, length: 0 })
    Composite.add(engine.world, constraint)
    grabbed = { constraint, start: at }
    root.dataset.grabbing = ""
  }
  function onMove(event) {
    if (event.pointerType !== "mouse" || progress.p >= 0.01) return
    const at = point(event)
    if (grabbed) {
      if (Math.hypot(at.x - grabbed.start.x, at.y - grabbed.start.y) > 6) dragged = true
      grabbed.constraint.pointA = { x: clamp(at.x, 0, width), y: Math.min(at.y, floor) }
      wake()
    } else push(at, clamp(event.movementX * 0.16, -7, 7), clamp(event.movementY * 0.16, -7, 7), size * 1.5)
  }
  function onUp() {
    if (!grabbed) return
    Composite.remove(engine.world, grabbed.constraint)
    grabbed = null
    delete root.dataset.grabbing
  }
  // Window capture runs before the page-transition handler on document.
  function onClick(event) {
    if (dragged && root.contains(event.target)) { event.preventDefault(); event.stopPropagation(); dragged = false }
  }

  build(window.scrollY > 40)
  trigger = gsap.to(progress, {
    p: 1, ease: "none",
    scrollTrigger: { trigger: root, start: "top top", end: () => `+=${Math.max(200, Math.min((slots[0].y + slots[count - 1].y) / 2 - window.innerHeight * 0.56, slots[0].y - window.innerHeight * 0.45))}`, scrub: 0.15, invalidateOnRefresh: true },
  })
  const watch = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting })
  watch.observe(root)
  let timer
  const resize = new ResizeObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (root.clientWidth === width && Math.abs(hero.offsetHeight - floor) < 4) return
      onUp()
      build(true)
      trigger.scrollTrigger.refresh()
      draw()
    }, 180)
  })
  resize.observe(root)
  gsap.ticker.add(tick)
  root.addEventListener("pointerdown", onDown)
  root.addEventListener("pointermove", onMove)
  window.addEventListener("pointerup", onUp)
  window.addEventListener("pointercancel", onUp)
  window.addEventListener("click", onClick, true)
  return () => {
    clearTimeout(timer)
    watch.disconnect()
    resize.disconnect()
    gsap.ticker.remove(tick)
    trigger.scrollTrigger?.kill()
    trigger.kill()
    root.removeEventListener("pointerdown", onDown)
    root.removeEventListener("pointermove", onMove)
    window.removeEventListener("pointerup", onUp)
    window.removeEventListener("pointercancel", onUp)
    window.removeEventListener("click", onClick, true)
    onUp()
    Engine.clear(engine)
    tiles.forEach(tile => { tile.style.transform = ""; tile.style.removeProperty("--tidy") })
  }
}

export default function ClutterStage({ collection, catalog, headline, titleId, intro, actions, notes }) {
  const root = useRef(null)
  const { label, goal, shippedCount, releasedApps, remaining } = getCollectionProgress(collection, catalog)
  const total = Math.max(goal, shippedCount)
  const lines = headline.split("\n").map(line => line.trim()).filter(Boolean)

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      let stop, cancelled = false
      import("matter-js").then(module => { if (!cancelled && root.current) stop = runClutter(module.default || module, root.current) })
      return () => { cancelled = true; stop?.() }
    })
    return () => mm.revert()
  }, [total, shippedCount])

  return <div ref={root} className={styles.stage} style={{ "--n": total }}>
    <section data-hero className={styles.hero} aria-labelledby={titleId}>
      <h1 id={titleId} className={styles.headline}>{lines.map((line, index) => {
        const tight = lines.length > 1 && index < lines.length - 1
        return <span key={index} className={`${styles.line} ${tight ? styles.tight : styles.roomy}`} style={{ "--em": lineEm(line) }}>{line}{" "}</span>
      })}</h1>
      <div className={styles.intro}><p>{intro}</p><div className={styles.actions}>{actions}</div></div>
    </section>
    <section className={styles.goal} aria-labelledby={`${collection}-goal-title`}>
      <div className={styles.goalCopy}>
        <h2 id={`${collection}-goal-title`}>The {label} goal</h2>
        <p className={styles.count}><span className="sr-only">{shippedCount} of {goal}</span><span aria-hidden="true">{shippedCount}<i>/{goal}</i></span></p>
        <p>{label} apps shipped, and {remaining} still to build. Follow along as the collection grows.</p>
        <ul className={styles.notes}>{notes.map((note, index) => <li key={index}>{note}</li>)}</ul>
      </div>
      <div className={styles.grid}>
        {releasedApps.map(app => <Link key={app.slug} data-tile href={`/${app.slug}`} className={`${styles.tile} ${styles.shipped}`} draggable={false}><Image src={getAppIcon(app)} alt={app.name} width={160} height={160} draggable={false} priority /></Link>)}
        {Array.from({ length: total - shippedCount }, (_, index) => {
          const color = colors[(index * 5 + Math.floor(index / 6)) % colors.length]
          return <span key={index} data-tile aria-hidden="true" className={styles.tile} style={{ "--c": color, "--on": color === "var(--cobalt)" ? "#fff" : undefined }}>{shippedCount + index + 1}</span>
        })}
      </div>
    </section>
  </div>
}
