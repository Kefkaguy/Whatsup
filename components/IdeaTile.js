import styles from "./IdeaTile.module.css"

const tones = {
  "Everyday life": ["var(--sun)"],
  "Home & organization": ["var(--leaf-soft)"],
  "Health & wellbeing": ["var(--pink)"],
  "Work & creativity": ["var(--cobalt)", "#fff"],
  "Something else": ["var(--tomato)"],
}

export default function IdeaTile({ idea, as: Tag = "article", heading: Heading = "h3", className = "", ...props }) {
  const [background, color = "var(--ink)"] = tones[idea.category] || tones["Everyday life"]
  return <Tag className={`${styles.tile} ${className}`} style={{ background, color }} {...props}>
    <Heading className={styles.title}>{idea.title}</Heading>
    <p className={styles.text}>{idea.description}</p>
    <p className={styles.meta}><span>{idea.author || "Anonymous"}</span><span>{idea.category.replaceAll(" & ", " and ")}</span></p>
  </Tag>
}
