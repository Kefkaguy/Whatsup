import { getCollectionProgress } from "@/lib/apps"
import styles from "@/styles/Home.module.css"

export default function CollectionGoal({ collection, catalog }) {
  const { label, goal, shippedCount, releasedApps, remaining } = getCollectionProgress(collection, catalog)
  const titleId = `${collection}-goal-title`
  return <section className={`${styles.wrap} ${styles.goal}`} aria-labelledby={titleId}>
    <div className={styles.goalHeading}>
      <div><h2 id={titleId} className={styles.eyebrow}>The {label} goal</h2><p className={styles.goalNumber}>{shippedCount}<span>/{goal}</span></p></div>
      <p>{label} apps shipped, and {remaining} still to build. Follow along as the collection grows.</p>
    </div>
    <div className={styles.progress} style={{ gridTemplateColumns: `repeat(${goal}, minmax(0, 1fr))` }} role="progressbar" aria-label={`${label} apps shipped`} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(shippedCount, goal)} aria-valuetext={`${shippedCount} of ${goal} ${label} apps shipped`}>
      {Array.from({ length: goal }, (_, index) => <span key={index} className={index < shippedCount ? styles.shipped : undefined} />)}
    </div>
    <div className={styles.goalLabels}><span>{releasedApps.map(app => app.name).join(", ") || "The collection starts here."}</span><span>{goal}</span></div>
  </section>
}
