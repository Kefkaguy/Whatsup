import Image from "next/image"
import styles from "./AppScenes.module.css"

export default function PosterRow({ images, icon, name, priority = false }) {
  if (!images.length) return <div className={styles.emblem} data-emblem><Image src={icon} alt={`${name} icon`} width={420} height={420} priority={priority} /></div>
  return <div className={styles.posters}>{images.slice(0, 3).map((image, index) => <div key={image.url + index} data-poster className={styles.poster}><Image src={image.url} alt={image.alt} width={600} height={1300} sizes="(max-width: 900px) 32vw, 19vw" priority={priority} /></div>)}</div>
}
