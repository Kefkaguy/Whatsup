import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { gsap, useIsoLayoutEffect } from "@/lib/gsap"
import { getAppIcon, getAppImages, getAppTheme, themeVars } from "@/lib/app-themes"
import { lineEm } from "@/lib/type-fit"
import { isFileDownload } from "@/components/AppStoreLink"
import PosterRow from "./PosterRow"
import styles from "./AppScenes.module.css"

// Posters begin as a dropped stack and straighten into a row.
export const messyPosters = { xPercent: index => (1 - index) * 78, yPercent: index => [16, 4, 22][index], rotation: index => [-15, 7, 19][index] }
// Desktop windows are wide, so they only need a nudge to look dropped.
export const messyWindows = { xPercent: index => [-9, 7, -5][index], yPercent: index => [9, 5, 12][index], rotation: index => [-6, 5, -11][index] }

export default function AppScenes({ apps }) {
  const root = useRef(null)
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", pinned: "(prefers-reduced-motion: no-preference) and (min-width: 901px) and (min-height: 640px)" }, context => {
      if (!context.conditions.motion) return
      const { pinned } = context.conditions
      const scenes = [...root.current.querySelectorAll("[data-scene]")]
      const marks = [...root.current.querySelectorAll("[data-mark]")]
      scenes.forEach((scene, index) => {
        // Sticky panels move while pinned, so triggers use the static marker above each one.
        const trigger = marks[index]
        const next = marks[index + 1]
        gsap.fromTo(scene.querySelector("[data-name]"), { "--w": 50 }, { "--w": 150, ease: "none", scrollTrigger: { trigger, start: "top 85%", end: pinned ? "top -10%" : "top 25%", scrub: 0.15 } })
        const posters = scene.querySelectorAll("[data-poster]")
        if (posters.length) gsap.from(posters, { ...(scene.dataset.scene === "wide" ? messyWindows : messyPosters), ease: "power2.inOut", stagger: 0.08, scrollTrigger: { trigger: pinned ? trigger : posters[0].parentNode, start: pinned ? (next ? "top 30%" : "top 60%") : "top 95%", end: pinned ? (next ? "top -45%" : "top top") : "top 45%", scrub: 0.15 } })
        const emblem = scene.querySelector("[data-emblem]")
        if (emblem) gsap.from(emblem, { rotation: -240, scale: 0.55, ease: "none", scrollTrigger: { trigger, start: "top 90%", end: "top -20%", scrub: 0.15 } })
        if (pinned && next) gsap.to(scene.firstElementChild, { yPercent: -14, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } })
      })
    })
    return () => mm.revert()
  }, [apps.map(app => app.slug).join()])

  return <div ref={root} className={styles.scenes}>{apps.map((app, index) => {
    const windows = app.collection === "windows"
    const link = windows ? app.downloadUrl : app.storeUrl
    return <div key={app.slug} className={styles.group}>
      <div data-mark className={styles.mark} />
      <article data-scene={windows ? "wide" : "tall"} className={`${styles.scene} ${index === apps.length - 1 ? styles.last : ""}`} style={themeVars(getAppTheme(app))}>
        <div className={styles.inner}>
          <h3 data-name className={`stretch ${styles.name}`} style={{ "--w": 150, "--em": Math.max(lineEm(app.name), 5) }}>{app.name}</h3>
          <div className={styles.body}>
            <div className={styles.copy}>
              <div className={styles.meta}><Image src={getAppIcon(app)} alt="" width={56} height={56} /><span>{app.category}<br />{app.platform || "iPhone"}</span></div>
              <p className={styles.headline}>{app.headline}</p>
              <p className={styles.description}>{app.shortDescription}</p>
              <div className={styles.actions}>
                {app.status === "released" && link ? <a href={link} {...(isFileDownload(link) ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="btn btn-scene">{windows ? "Download for Windows" : "Get it on the App Store"}<span className="sr-only">: {app.name}{isFileDownload(link) ? "" : " (opens in a new tab)"}</span><ArrowUpRight size={18} aria-hidden="true" /></a> : <span>Coming soon</span>}
                <Link href={`/${app.slug}`} className="line-link">See how {app.name} works</Link>
              </div>
            </div>
            <PosterRow images={getAppImages(app)} icon={getAppIcon(app)} name={app.name} wide={windows} />
          </div>
        </div>
      </article>
    </div>
  })}</div>
}
