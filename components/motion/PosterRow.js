import Image from "next/image"
import styles from "./AppScenes.module.css"

export default function PosterRow({ images, icon, name, wide = false, priority = false }) {
  if (!images.length) return <div className={styles.emblem} data-emblem><Image src={icon} alt={`${name} icon`} width={420} height={420} priority={priority} /></div>
  // Desktop apps: a stack of windows with the first image in front.
  if (wide) return <div className={styles.windows}>{images.slice(0, 3).map((image, index, all) => <div key={image.url + index} data-poster className={styles.window} style={{ "--back": index, "--count": all.length, zIndex: all.length - index }}><Image src={image.url} alt={image.alt} width={1920} height={1200} sizes="(max-width: 900px) 90vw, 50vw" priority={priority} /></div>)}</div>
  return <div className={styles.posters}>{images.slice(0, 3).map((image, index) => <div key={image.url + index} data-poster className={styles.poster}><Image src={image.url} alt={image.alt} width={600} height={1300} sizes="(max-width: 900px) 32vw, 19vw" priority={priority} /></div>)}</div>
}
